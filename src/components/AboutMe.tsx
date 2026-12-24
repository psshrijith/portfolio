import { type ReactElement } from "react";
import { FormattedMessage } from "react-intl";

const AboutMe = (): ReactElement => {
    return (
        <section
            id="about"
            className="section-shell grid gap-8 py-16 lg:grid-cols-2 lg:gap-16 lg:py-24"
        >
            <h2 className="section-title">
                <FormattedMessage id="about.title" />
            </h2>
            <div className="muted-copy max-w-xl space-y-5 text-lg leading-8">
                <p><FormattedMessage id="about.story.start" /></p>
                <p><FormattedMessage id="about.story.testing" /></p>
                <p><FormattedMessage id="about.story.now" /></p>
            </div>
        </section>
    );
};

export default AboutMe;
