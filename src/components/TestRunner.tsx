import { useEffect, useState, type ReactElement } from "react";
import { useReducedMotion } from "framer-motion";
import { FormattedMessage } from "react-intl";
import { FaCheck, FaChevronDown, FaRotateRight } from "react-icons/fa6";

// Each test has a matching ".detail" message with the work behind it.
const suites = [
    { titleId: "tests.frontend", testIds: ["tests.features", "tests.bugs", "tests.data", "tests.analytics"] },
    { titleId: "tests.quality", testIds: ["tests.automation"] },
];
const allTestIds = suites.flatMap((suite) => suite.testIds);

const MS_PER_TEST = 550;

const StatusIcon = ({ status }: { status: "queued" | "running" | "passed" }): ReactElement => {
    if (status === "passed") return <FaCheck aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-[var(--pass)]" />;
    return (
        <span
            aria-hidden="true"
            className={`h-3.5 w-3.5 shrink-0 rounded-full border-2 border-[var(--border)] ${
                status === "running" ? "animate-spin border-t-[var(--accent)]" : ""
            }`}
        />
    );
};

const TestRunner = (): ReactElement => {
    const reduceMotion = useReducedMotion();
    const [finished, setFinished] = useState(0);
    const [openTest, setOpenTest] = useState<string | null>(allTestIds[0]);
    const passed = reduceMotion ? allTestIds.length : finished;
    const isDone = passed === allTestIds.length;

    // Finish one test, wait, finish the next, until none are left.
    useEffect(() => {
        if (isDone) return;
        const timer = window.setTimeout(() => setFinished((count) => count + 1), MS_PER_TEST);
        return () => window.clearTimeout(timer);
    }, [finished, isDone]);

    return (
        <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] font-mono text-[13px] shadow-xl shadow-black/20">
            <div className="h-1 bg-[var(--border)]">
                <div
                    className="h-full origin-left bg-[var(--pass)] transition-transform duration-500 ease-out"
                    style={{ transform: `scaleX(${passed / allTestIds.length})` }}
                />
            </div>

            <div className="p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold">shrijith.spec.ts</p>
                    <button
                        type="button"
                        onClick={() => setFinished(0)}
                        className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1 text-[var(--accent)] hover:bg-[var(--bg)]"
                    >
                        <FaRotateRight aria-hidden="true" />
                        <FormattedMessage id="tests.rerun" />
                    </button>
                </div>

                {suites.map(({ titleId, testIds }) => (
                    <div key={titleId} className="mt-3">
                        <p className="muted-copy"><FormattedMessage id={titleId} /></p>
                        <ul className="mt-1">
                            {testIds.map((testId) => {
                                const position = allTestIds.indexOf(testId);
                                const status = position < passed ? "passed" : position === passed ? "running" : "queued";
                                const isOpen = openTest === testId;
                                return (
                                    <li key={testId}>
                                        <button
                                            type="button"
                                            aria-expanded={isOpen}
                                            onClick={() => setOpenTest(isOpen ? null : testId)}
                                            className={`flex w-full cursor-pointer items-center gap-3 py-1 text-left leading-5 transition-opacity hover:text-[var(--accent)] ${
                                                status === "queued" ? "opacity-60" : ""
                                            }`}
                                        >
                                            <StatusIcon status={status} />
                                            <span className="flex-1"><FormattedMessage id={testId} /></span>
                                            <FaChevronDown
                                                aria-hidden="true"
                                                className={`muted-copy h-2.5 w-2.5 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`}
                                            />
                                        </button>
                                        {/* Animating a grid row from 0fr to 1fr opens to any text height */}
                                        <div
                                            className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                                                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                                            }`}
                                        >
                                            <div className={`overflow-hidden ${isOpen ? "" : "invisible"}`}>
                                                <p className="muted-copy pb-2 pl-6.5 leading-5">
                                                    <FormattedMessage id={`${testId}.detail`} />
                                                </p>
                                            </div>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}

                <p className={`mt-3 font-semibold ${isDone ? "text-[var(--pass)]" : "muted-copy"}`}>
                    <FormattedMessage
                        id={isDone ? "tests.summary" : "tests.running"}
                        values={{ count: allTestIds.length, current: passed + 1 }}
                    />
                </p>
            </div>
        </div>
    );
};

export default TestRunner;
