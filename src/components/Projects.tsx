import { useState, type ReactElement } from 'react';
import { motion } from 'framer-motion';
import { FormattedMessage, useIntl } from 'react-intl';
import { FaArrowUpRightFromSquare, FaGithub } from 'react-icons/fa6';
import { featuredProjects, otherProjects, type FeaturedProject } from '../data/projects';
import Reveal from './Reveal';

const FeaturedCard = ({ project, flipped }: { project: FeaturedProject; flipped: boolean }): ReactElement => {
  const intl = useIntl();
  const [activeImage, setActiveImage] = useState(0);
  const title = intl.formatMessage({ id: project.titleId });

  return (
    <article id={project.id} className="grid items-center gap-7 lg:grid-cols-12 lg:gap-12">
      <Reveal className={`group lg:col-span-7 ${flipped ? 'lg:order-2' : ''}`}>
        <div className="rounded-2xl bg-[var(--fill)] p-3 sm:p-6">
          <div className="overflow-hidden rounded-lg">
            <motion.img
              key={activeImage}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.35 }}
              src={project.images[activeImage]}
              alt={intl.formatMessage({ id: 'projects.screenshot' }, { title })}
              loading="lazy"
              className="aspect-[19/10] w-full object-cover object-top transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.04]"
            />
          </div>
        </div>
        {project.images.length > 1 && (
          <div className="mt-3 flex gap-3">
            {project.images.map((image, index) => (
              <button
                key={image}
                type="button"
                onClick={() => setActiveImage(index)}
                aria-label={intl.formatMessage({ id: 'projects.showScreenshot' }, { number: index + 1 })}
                aria-pressed={index === activeImage}
                className={`h-14 w-24 cursor-pointer overflow-hidden rounded-lg border-2 ${
                  index === activeImage ? 'border-[var(--accent)]' : 'border-[var(--border)]'
                }`}
              >
                <img src={image} alt="" loading="lazy" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </Reveal>

      <Reveal className="lg:col-span-5" delay={0.12}>
        <h3 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h3>
        <p className="muted-copy mt-4 text-lg leading-8">
          <FormattedMessage id={project.descriptionId} />
        </p>
        <p className="mt-4 font-mono text-sm text-[var(--accent)]">{project.tech.join(', ')}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          {project.demo && (
            <a href={project.demo} target="_blank" rel="noopener noreferrer" className="button button-primary">
              <FormattedMessage id="projects.demo" />
              <FaArrowUpRightFromSquare aria-hidden="true" />
            </a>
          )}
          <a href={project.link} target="_blank" rel="noopener noreferrer" className="button">
            <FaGithub aria-hidden="true" />
            <FormattedMessage id="projects.cta" />
          </a>
        </div>
      </Reveal>
    </article>
  );
};

const Projects = (): ReactElement => (
  <section id="projects" className="section-shell py-16 lg:py-24">
    <h2 className="section-title max-w-3xl">
      <FormattedMessage id="projects.title" />
    </h2>

    <div className="mt-12 space-y-16 lg:space-y-24">
      {featuredProjects.map((project, index) => (
        <FeaturedCard key={project.id} project={project} flipped={index % 2 === 1} />
      ))}
    </div>

    <h3 className="mt-20 text-2xl font-bold tracking-tight">
      <FormattedMessage id="projects.moreLabel" />
    </h3>
    <ul className="mt-5 border-t border-[var(--border)]">
      {otherProjects.map(({ titleId, descriptionId, link }) => (
        <li key={titleId} className="border-b border-[var(--border)]">
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="group grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 py-6 md:grid-cols-[14rem_1fr_auto]"
          >
            <span className="text-xl font-semibold group-hover:text-[var(--accent)]">
              <FormattedMessage id={titleId} />
            </span>
            <span className="muted-copy order-3 col-span-2 leading-7 md:order-none md:col-span-1">
              <FormattedMessage id={descriptionId} />
            </span>
            <FaArrowUpRightFromSquare aria-hidden="true" className="text-[var(--accent)] transition-transform duration-200 motion-safe:group-hover:translate-x-1 motion-safe:group-hover:-translate-y-1" />
          </a>
        </li>
      ))}
    </ul>
  </section>
);

export default Projects;
