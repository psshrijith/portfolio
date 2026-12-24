import { type ReactElement } from "react";
import { FormattedMessage } from "react-intl";

const Footer = (): ReactElement => {
    return (
        <footer className="section-shell muted-copy flex flex-col justify-between gap-2 py-8 text-sm sm:flex-row">
            <p>© {new Date().getFullYear()} <FormattedMessage id="footer.copy" /></p>
            <p><FormattedMessage id="footer.note" /></p>
        </footer>
    );
};

export default Footer;
