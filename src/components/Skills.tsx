import { type ReactElement } from "react";
import { FormattedMessage } from "react-intl";
import Reveal from "./Reveal";
import skillCategories from "../data/skills";

const Skills = (): ReactElement => {
    return (
        <section id="skills" className="bg-[var(--surface)] py-16 lg:py-24">
            <div className="section-shell">
                <h2 className="section-title max-w-3xl">
                    <FormattedMessage id="skills.title" />
                </h2>
                <dl className="mt-10">
                    {skillCategories.map(({ titleId, skills }, index) => (
                        <Reveal
                            key={titleId}
                            delay={index * 0.08}
                            className="grid gap-2 border-t border-[var(--border)] py-6 md:grid-cols-[14rem_1fr]"
                        >
                            <dt className="font-semibold text-[var(--accent)] md:pt-1.5">
                                <FormattedMessage id={titleId} />
                            </dt>
                            <dd className="text-2xl leading-snug font-semibold tracking-tight sm:text-3xl">
                                {skills.join(", ")}
                            </dd>
                        </Reveal>
                    ))}
                </dl>
            </div>
        </section>
    );
};

export default Skills;
