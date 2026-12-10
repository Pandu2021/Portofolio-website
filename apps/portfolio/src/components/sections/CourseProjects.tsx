/**
 * @file CourseProjects.tsx
 * Hands-on projects from the certificate programs, shown as a sub-section of
 * the Tech Lab (H3 heading, H4 per project).
 *
 * Certificate name, year and verify link are looked up from certifications.json
 * by id, so the certificate list is never written twice ("one keyword, one home").
 */
import { certifications, courseProjects, type SiteContent } from '@portfolio/content';
import { ExternalLink } from '@/components/ui/ExternalLink';

/** Renders the course-project list. */
export function CourseProjects({ content }: { content: SiteContent }) {
  const { courseProjects: section, ui, locale } = content;
  return (
    <div className="course-projects">
      <div className="course-projects__head" data-reveal>
        <h3 id="course-projects-title" className="course-projects__title">
          {section.title}
        </h3>
        {section.intro && <p className="section__intro">{section.intro}</p>}
      </div>
      <ul className="course-grid" aria-labelledby="course-projects-title">
        {courseProjects.map((project) => {
          // In the project's own order (as on the CV), not the newest-first certificate order.
          const certs = project.certificationIds.flatMap((id) =>
            certifications.filter((c) => c.id === id),
          );
          const source = certs.length > 0 ? certs.map((c) => c.name).join(' & ') : project.program;
          const verifiable = certs.filter((c) => c.verifyUrl);
          const title = project.title[locale];
          return (
            <li key={project.id} className="card card--spotlight course-card" data-reveal>
              <div className="course-card__top">
                <h4 className="course-card__title">{title}</h4>
                {project.status === 'in-progress' && (
                  <span className="status" data-status="in-progress">
                    {ui.statusInProgress}
                  </span>
                )}
              </div>
              <p className="course-card__meta">
                {[project.course, source, project.year].filter(Boolean).join(' · ')}
              </p>
              <p className="course-card__text">{project.summary[locale]}</p>
              {project.stack.length > 0 && (
                <ul className="chips">
                  {project.stack.map((tech) => (
                    <li key={tech} className="chip chip--subtle">
                      {tech}
                    </li>
                  ))}
                </ul>
              )}
              {verifiable.length > 0 && (
                <div className="course-card__links">
                  {verifiable.map((cert) => (
                    <ExternalLink
                      key={cert.id}
                      href={cert.verifyUrl ?? ''}
                      newTabHint={ui.opensInNewTab}
                      className="link-muted"
                    >
                      {ui.verify}
                      {/* Several certificates: the name is visible, otherwise only for screen readers. */}
                      {verifiable.length > 1 ? (
                        <>: {cert.name}</>
                      ) : (
                        <span className="sr-only">: {cert.name}</span>
                      )}
                    </ExternalLink>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
