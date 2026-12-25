import { type ReactElement } from "react";
import { FormattedMessage } from "react-intl";
import Reveal from "./Reveal";
import { contactLinks, email } from "../data/contact";

const ContactDetails = (): ReactElement => {
    return (
        <section id="contact" className="bg-[var(--fill)] py-16 text-[var(--on-fill)] lg:py-24">
            <Reveal className="section-shell">
                <h2 className="display max-w-4xl">
                    <FormattedMessage id="contact.title" />
                </h2>
                <a
                    href={`mailto:${email}`}
                    className="mt-10 inline-block text-xl font-semibold break-all underline decoration-2 underline-offset-8 hover:decoration-4 focus-visible:outline-[var(--on-fill)] sm:text-3xl"
                >
                    {email}
                </a>
                <ul className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-lg font-semibold">
                    {contactLinks.map(({ icon, labelId, link, download }) => (
                        <li key={labelId}>
                            <a
                                href={link}
                                download={download}
                                {...(download ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                                className="flex items-center gap-2 py-2 underline-offset-4 hover:underline focus-visible:outline-[var(--on-fill)]"
                            >
                                {icon}
                                <FormattedMessage id={labelId} />
                            </a>
                        </li>
                    ))}
                </ul>
            </Reveal>
        </section>
    );
};

export default ContactDetails;
