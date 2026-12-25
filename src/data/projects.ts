import { careerConnectImage, moviesHomePage, moviesGrid, taskFlowBoard } from '../assets';

export type FeaturedProject = {
    id: string;
    titleId: string;
    descriptionId: string;
    tech: string[];
    images: string[];
    link: string;
    demo?: string; // only for projects that are live
};

// Projects with screenshots get a large layout.
export const featuredProjects: FeaturedProject[] = [
    {
        id: "taskflow",
        titleId: "projects.taskflow.title",
        descriptionId: "projects.taskflow.description",
        tech: ["React", "TypeScript", "Redux-Saga", "GraphQL", "Supabase", "Jest"],
        images: [taskFlowBoard],
        link: "https://github.com/psshrijith/TaskFlow",
        demo: "https://dummyflow.vercel.app",
    },
    {
        id: "careerconnect",
        titleId: "projects.careerconnect.title",
        descriptionId: "projects.careerconnect.description",
        tech: ["React", "Express", "GraphQL", "PostgreSQL"],
        images: [careerConnectImage],
        link: "https://github.com/Praveen-Anirudhan/careerconnect",
    },
    {
        id: "cinesearch",
        titleId: "projects.cinesearch.title",
        descriptionId: "projects.cinesearch.description",
        tech: ["React", "OMDb API"],
        images: [moviesHomePage, moviesGrid],
        link: "https://github.com/psshrijith/omdbapp",
    },
];

// Projects without screenshots are shown as a compact list.
export const otherProjects = [
    {
        titleId: "projects.youtube.title",
        descriptionId: "projects.youtube.description",
        link: "https://github.com/psshrijith/youtubeCloneApp",
    },
    {
        titleId: "projects.bankist.title",
        descriptionId: "projects.bankist.description",
        link: "https://github.com/psshrijith/bankist_app",
    },
    {
        titleId: "projects.portfolio.title",
        descriptionId: "projects.portfolio.description",
        link: "https://github.com/psshrijith/portfolio",
    },
];
