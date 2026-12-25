import { useState, type ReactElement } from "react";
import { motion } from "framer-motion";

// Where each letter falls to. Fixed values, so it looks the same every time.
const falls = [
    { y: 14, rotate: -16 },
    { y: -10, rotate: 11 },
    { y: 20, rotate: 19 },
    { y: -6, rotate: -13 },
    { y: 16, rotate: 24 },
];

const FIRST_RUN_DELAY = 1;

// Letters break apart and snap back: once on load, then on every hover.
const BreakableWord = ({ word }: { word: string }): ReactElement => {
    const [runId, setRunId] = useState(0);

    return (
        <span className="inline-block" onPointerEnter={() => setRunId((id) => id + 1)}>
            {/* Screen readers get the whole word, not separate letters */}
            <span className="sr-only">{word}</span>
            <span key={runId} aria-hidden="true">
                {[...word].map((letter, index) => {
                    const { y, rotate } = falls[index % falls.length];
                    return (
                        <motion.span
                            key={index}
                            className="inline-block"
                            animate={{ y: [0, y, y, 0], rotate: [0, rotate, rotate, 0] }}
                            transition={{
                                duration: 1.1,
                                times: [0, 0.2, 0.65, 1],
                                delay: (runId === 0 ? FIRST_RUN_DELAY : 0) + index * 0.04,
                                ease: "easeOut",
                            }}
                        >
                            {letter}
                        </motion.span>
                    );
                })}
            </span>
        </span>
    );
};

export default BreakableWord;
