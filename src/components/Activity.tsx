import { useEffect, useRef, useState, type ReactElement } from "react";
import { animate, motion, useReducedMotion } from "framer-motion";
import { FormattedMessage, FormattedNumber } from "react-intl";
import { FaGithub, FaRotateRight } from "react-icons/fa6";
import { days, summary } from "../data/activity";
import ContributionCity from "./ContributionCity";
import Reveal from "./Reveal";

const MS_PER_DAY = 9; // a new building starts this often

// Two big numbers that climb in step with the buildings.
const Counters = ({ runId }: { runId: number }): ReactElement => {
    const totalRef = useRef<HTMLSpanElement>(null);
    const streakRef = useRef<HTMLSpanElement>(null);
    const reduceMotion = useReducedMotion();

    useEffect(() => {
        if (runId === 0 || reduceMotion) return;

        const controls = animate(0, days.length - 1, {
            duration: (days.length * MS_PER_DAY) / 1000,
            ease: "linear",
            // Write straight to the page: re-rendering React 60 times a second is wasteful.
            onUpdate: (value) => {
                const day = days[Math.round(value)];
                if (totalRef.current) totalRef.current.textContent = day.totalSoFar.toLocaleString("en");
                if (streakRef.current) streakRef.current.textContent = day.longestSoFar.toLocaleString("en");
            },
        });
        return () => controls.stop();
    }, [runId, reduceMotion]);

    const items = [
        { ref: totalRef, value: summary.contributions, labelId: "activity.contributions" },
        { ref: streakRef, value: summary.longestStreak, labelId: "activity.streak" },
    ];

    return (
        <dl className="flex gap-10 sm:gap-14">
            {items.map(({ ref, value, labelId }) => (
                <div key={labelId} className="flex flex-col-reverse">
                    <dt className="muted-copy mt-1">
                        <FormattedMessage id={labelId} />
                    </dt>
                    <dd className="text-5xl font-extrabold tracking-tight text-[var(--accent)] tabular-nums sm:text-7xl">
                        <span className="sr-only"><FormattedNumber value={value} /></span>
                        <span ref={ref} aria-hidden="true">{value.toLocaleString("en")}</span>
                    </dd>
                </div>
            ))}
        </dl>
    );
};

const Activity = (): ReactElement => {
    const [runId, setRunId] = useState(0); // 0 = not on screen yet

    return (
        <section id="activity" className="section-shell py-16 lg:py-24">
            <Reveal className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
                <div>
                    <h2 className="section-title">
                        <FormattedMessage id="activity.title" />
                    </h2>
                    <p className="muted-copy mt-5 max-w-md text-lg leading-8">
                        <FormattedMessage id="activity.intro" />
                    </p>
                </div>
                <Counters runId={runId} />
            </Reveal>

            <motion.div
                onViewportEnter={() => setRunId((id) => id || 1)}
                viewport={{ once: true, amount: 0.35 }}
                className="mt-6"
            >
                <ContributionCity runId={runId} msPerDay={MS_PER_DAY} />
            </motion.div>

            <div className="mt-8 flex flex-wrap gap-3">
                <button type="button" onClick={() => setRunId((id) => id + 1)} className="button cursor-pointer">
                    <FaRotateRight aria-hidden="true" />
                    <FormattedMessage id="activity.replay" />
                </button>
                <a
                    href="https://github.com/psshrijith"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="button"
                >
                    <FaGithub aria-hidden="true" />
                    <FormattedMessage id="activity.cta" />
                </a>
            </div>
        </section>
    );
};

export default Activity;
