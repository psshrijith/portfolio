import { FaGithub, FaLinkedin, FaFileArrowDown } from "react-icons/fa6";

export const email = "shrijithps89@gmail.com";

export const contactLinks = [
    {
        icon: <FaGithub aria-hidden="true" />,
        labelId: "contact.github.label",
        link: "https://github.com/psshrijith",
    },
    {
        icon: <FaLinkedin aria-hidden="true" />,
        labelId: "contact.linkedin.label",
        link: "https://www.linkedin.com/in/psshrijith",
    },
    {
        icon: <FaFileArrowDown aria-hidden="true" />,
        labelId: "contact.resume.label",
        link: "/resume.pdf",
        download: "Shrijith_Resume.pdf",
    },
];
