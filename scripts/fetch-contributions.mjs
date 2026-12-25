// Saves the public GitHub contribution calendar to src/data/contributions.json.
// Run by hand with `npm run contributions`. It also runs before a build on a CI
// or hosting server, so each deploy gets fresh numbers.
import { writeFile } from 'node:fs/promises';

const USERNAME = 'psshrijith';
const OUTPUT = new URL('../src/data/contributions.json', import.meta.url);

const isLocalBuild = process.env.npm_lifecycle_event === 'prebuild' && !process.env.CI;

const fetchDays = async () => {
  const response = await fetch(`https://github.com/users/${USERNAME}/contributions`, {
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
  const html = await response.text();

  // Tooltips hold the counts ("10 contributions on ..."), linked to a day by id.
  const counts = new Map(
    [...html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>\s*(No|[\d,]+) contribution/g)].map(
      ([, id, count]) => [id, count === 'No' ? 0 : Number(count.replaceAll(',', ''))],
    ),
  );

  const days = [...html.matchAll(/data-date="([\d-]+)" id="([^"]+)" data-level="(\d)"/g)]
    .filter(([, , id]) => counts.has(id))
    .map(([, date, id, level]) => ({ date, count: counts.get(id), level: Number(level) }))
    .sort((a, b) => a.date.localeCompare(b.date));

  // If GitHub changes its page, stop here instead of saving broken data.
  if (days.length < 300) throw new Error(`Only found ${days.length} days`);
  return days;
};

if (!isLocalBuild) {
  try {
    const days = await fetchDays();
    await writeFile(OUTPUT, JSON.stringify(days) + '\n');
    console.log(`Saved ${days.length} days of contributions.`);
  } catch (error) {
    // A GitHub problem should not break the build: keep the last saved data.
    console.warn(`Contributions not updated: ${error.message}`);
  }
}
