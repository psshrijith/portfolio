import type { ReactElement } from "react";
import { FormattedMessage, useIntl } from "react-intl";
import { FaMoon, FaSun } from "react-icons/fa";

type ThemeMode = 'light' | 'dark';

type HeadersProps = {
    theme: ThemeMode;
    onToggleTheme: () => void;
};

const links = [
    { labelId: "header.nav.projects", href: "#projects" },
    { labelId: "header.nav.skills", href: "#skills" },
    { labelId: "header.nav.about", href: "#about" },
    { labelId: "header.nav.contact", href: "#contact" },
];

const Headers = ({ theme, onToggleTheme }: HeadersProps): ReactElement => {
    const intl = useIntl();

    return (
        <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--bg)]">
            <div className="section-shell flex h-16 items-center justify-between gap-3">
                <a href="#top" className="text-lg font-extrabold tracking-tight">
                    <span className="sm:hidden">PS</span>
                    <span className="hidden sm:inline"><FormattedMessage id="header.brand.name" /></span>
                </a>

                <div className="flex items-center gap-3 sm:gap-7">
                    <nav className="flex gap-3 text-sm font-medium sm:gap-7 sm:text-base">
                        {links.map(({ labelId, href }) => (
                            <a
                                key={labelId}
                                href={href}
                                className="py-2 decoration-[var(--fill)] decoration-2 underline-offset-8 hover:underline"
                            >
                                <FormattedMessage id={labelId} />
                            </a>
                        ))}
                    </nav>
                    <button
                        type="button"
                        onClick={onToggleTheme}
                        aria-label={intl.formatMessage({
                            id: theme === 'light' ? 'header.theme.toDark' : 'header.theme.toLight',
                        })}
                        className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-lg text-[var(--accent)] hover:bg-[var(--surface)]"
                    >
                        {theme === 'light' ? <FaMoon aria-hidden="true" /> : <FaSun aria-hidden="true" />}
                    </button>
                </div>
            </div>
        </header>
    );
};

export default Headers;
