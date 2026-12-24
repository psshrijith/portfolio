import type { ReactElement } from "react";
import { FormattedMessage, useIntl } from "react-intl";
import { FaArrowDown } from "react-icons/fa6";
import profilePic from "../assets/shrijith.jpg";
import TestRunner from "./TestRunner";

const Hero = (): ReactElement => {
    const intl = useIntl();

    return (
        <section
            id="top"
            className="section-shell grid items-center gap-12 py-12 lg:grid-cols-[1.25fr_1fr] lg:gap-16 lg:py-20"
        >
            <div>
                <h1 className="display">
                    <FormattedMessage id="hero.title.build" />{" "}
                    <span className="text-[var(--accent)]">
                        <FormattedMessage id="hero.title.break" />
                    </span>
                </h1>
                <p className="muted-copy mt-7 max-w-xl text-lg leading-8">
                    <FormattedMessage id="hero.intro" />
                </p>
                <div className="mt-9 flex flex-wrap gap-3">
                    <a href="#projects" className="button button-primary">
                        <FormattedMessage id="hero.cta.work" />
                        <FaArrowDown aria-hidden="true" />
                    </a>
                    <a href="/resume.pdf" download="Shrijith_Resume.pdf" className="button">
                        <FormattedMessage id="hero.cta.resume" />
                    </a>
                </div>
            </div>

            <div>
                <img
                    src={profilePic}
                    alt={intl.formatMessage({ id: 'about.profile.alt' })}
                    className="aspect-square w-full rounded-2xl object-cover"
                />
                {/* Pulled up so it overlaps the portrait */}
                <div className="relative mx-3 -mt-24 sm:mx-6">
                    <TestRunner />
                </div>
            </div>
        </section>
    );
};

export default Hero;
