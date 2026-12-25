import type { ReactElement } from "react";
import { FormattedMessage, useIntl } from "react-intl";
import { motion } from "framer-motion";
import { FaArrowDown } from "react-icons/fa6";
import profilePic from "../assets/shrijith.jpg";
import BreakableWord from "./BreakableWord";
import TestRunner from "./TestRunner";

// Shared entrance: each part of the hero rises in, one after another.
const enter = (delay: number) => ({
    initial: { opacity: 0, y: 28 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] as const },
});

const Hero = (): ReactElement => {
    const intl = useIntl();

    return (
        <section
            id="top"
            className="section-shell grid items-center gap-12 py-12 lg:grid-cols-[1.25fr_1fr] lg:gap-16 lg:py-20"
        >
            <div>
                <motion.h1 {...enter(0)} className="display">
                    <FormattedMessage id="hero.title.build" />{" "}
                    <span className="text-[var(--accent)]">
                        <FormattedMessage
                            id="hero.title.break"
                            values={{ broken: (chunks) => <BreakableWord key="broken" word={chunks.join("")} /> }}
                        />
                    </span>
                </motion.h1>
                <motion.p {...enter(0.12)} className="muted-copy mt-7 max-w-xl text-lg leading-8">
                    <FormattedMessage id="hero.intro" />
                </motion.p>
                <motion.div {...enter(0.24)} className="mt-9 flex flex-wrap gap-3">
                    <a href="#projects" className="button button-primary">
                        <FormattedMessage id="hero.cta.work" />
                        <FaArrowDown aria-hidden="true" />
                    </a>
                    <a href="/resume.pdf" download="Shrijith_Resume.pdf" className="button">
                        <FormattedMessage id="hero.cta.resume" />
                    </a>
                </motion.div>
            </div>

            <motion.div {...enter(0.15)}>
                <img
                    src={profilePic}
                    alt={intl.formatMessage({ id: 'about.profile.alt' })}
                    className="aspect-[6/5] w-full rounded-2xl object-cover object-top"
                />
                {/* Pulled up so it overlaps the portrait */}
                <div className="relative mx-3 -mt-24 sm:mx-6">
                    <TestRunner />
                </div>
            </motion.div>
        </section>
    );
};

export default Hero;
