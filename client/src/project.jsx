import RecordManager, { formatDate } from "../components/RecordManager.jsx";
import projectApi from "./api/api-project.js";
import { projects as projectArt } from "./data/portfolio.js";

// Projects now come from MongoDB (/api/projects).
// If a record has the same title as one of the original projects, reuse its illustration.
export default function Projects() {
  return (
    <section className="section">
      <p className="eyebrow">SELECTED WORK</p>
      <h1>Projects &amp; coursework</h1>
      <p className="lead">A clear account of what I worked on, what I contributed, and what the work produced.</p>
      <RecordManager
        api={projectApi}
        singular="Project"
        plural="projects"
        idPrefix="project"
        renderItem={(item) => {
          const art = projectArt.find((p) => p.title === item.title);
          return (
            <article className={art ? "project-card" : "project-card no-media"}>
              {art && (
                <figure className="project-media">
                  <img src={art.image} alt={art.imageAlt} loading="lazy" />
                </figure>
              )}
              <div className="project-content">
                <p className="eyebrow">{item.completion ? `Completed ${formatDate(item.completion)}` : "Project"}</p>
                <h2>{item.title}</h2>
                <p>{item.description}</p>
                {art && <div className="tags">{art.technologies.map((t) => <span key={t}>{t}</span>)}</div>}
                {art && art.link && <a className="text-link" href={art.link} target="_blank" rel="noreferrer">{art.linkLabel} ↗</a>}
              </div>
            </article>
          );
        }}
      />
    </section>
  );
}
