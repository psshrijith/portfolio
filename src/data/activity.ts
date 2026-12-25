import savedDays from './contributions.json';

const MONTHS_SHOWN = 12;

// Keep the latest 12 calendar months ("2026-08" is the month part of a date).
const monthOf = (date: string) => date.slice(0, 7);
export const months = [...new Set(savedDays.map((day) => monthOf(day.date)))].slice(-MONTHS_SHOWN);

// Walk through the year once, noting the totals as they stood on each day.
let total = 0;
let streak = 0;
let longest = 0;
let longestEnd = -1;

const walked = savedDays
    .filter((day) => months.includes(monthOf(day.date)))
    .map(({ date, count }, index) => {
        total += count;
        streak = count > 0 ? streak + 1 : 0;
        if (streak > longest) {
            longest = streak;
            longestEnd = index;
        }
        return { date, count, index, month: monthOf(date), totalSoFar: total, longestSoFar: longest };
    });

export const days = walked.map((day) => ({
    ...day,
    inLongestStreak: day.index > longestEnd - longest && day.index <= longestEnd,
}));

export type Day = (typeof days)[number];

export const summary = {
    contributions: total,
    longestStreak: longest,
    activeDays: days.filter((day) => day.count > 0).length,
};

// Dates are saved as plain days, so read and show them in UTC to avoid shifting.
export const toDate = (date: string) => new Date(`${date}T00:00:00Z`);
