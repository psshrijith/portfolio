import { useState, type ReactElement } from "react";
import { motion } from "framer-motion";
import { FormattedMessage } from "react-intl";
import { FaCheck, FaRotateRight } from "react-icons/fa6";

// Each "test" links to the part of the page that proves it.
const tests = [
    { labelId: "tests.ui", href: "#projects" },
    { labelId: "tests.automation", href: "#skills" },
    { labelId: "tests.fullstack", href: "#careerconnect" },
    { labelId: "tests.learning", href: "#about" },
];

const STEP_SECONDS = 0.35;

const TestRunner = (): ReactElement => {
    const [runId, setRunId] = useState(0);

    return (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 font-mono text-[13px] shadow-xl shadow-black/20 sm:p-5">
            <div className="flex items-center justify-between gap-3">
                <p className="font-semibold">shrijith.spec.ts</p>
                <button
                    type="button"
                    onClick={() => setRunId((id) => id + 1)}
                    className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1 text-[var(--accent)] hover:bg-[var(--bg)]"
                >
                    <FaRotateRight aria-hidden="true" />
                    <FormattedMessage id="tests.rerun" />
                </button>
            </div>

            {/* A new key makes React rebuild this block, which replays the animation. */}
            <div key={runId}>
                <ul className="mt-3 space-y-1">
                    {tests.map(({ labelId, href }, index) => (
                        <motion.li
                            key={labelId}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3 + index * STEP_SECONDS, duration: 0.25 }}
                        >
                            <a href={href} className="flex gap-3 py-1 leading-5 hover:underline">
                                <FaCheck aria-hidden="true" className="mt-1 shrink-0 text-[var(--pass)]" />
                                <FormattedMessage id={labelId} />
                            </a>
                        </motion.li>
                    ))}
                </ul>
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 + tests.length * STEP_SECONDS }}
                    className="mt-3 font-semibold text-[var(--pass)]"
                >
                    <FormattedMessage id="tests.summary" values={{ count: tests.length }} />
                </motion.p>
            </div>
        </div>
    );
};

export default TestRunner;
