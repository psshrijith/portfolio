import type { ReactElement, ReactNode } from "react";
import { motion } from "framer-motion";

type RevealProps = {
    children: ReactNode;
    className?: string;
    delay?: number;
};

// Fades its children up into place the first time they scroll into view.
const Reveal = ({ children, className, delay = 0 }: RevealProps): ReactElement => (
    <motion.div
        className={className}
        initial={{ opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "0px 0px -80px 0px" }}
        transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
    >
        {children}
    </motion.div>
);

export default Reveal;
