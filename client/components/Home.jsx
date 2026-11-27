import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { profile, projects as fallbackProjects } from "../src/data/portfolio.js";
import projectApi from "../src/api/api-project.js";
import { formatDate } from "./RecordManager.jsx";

export default function Home({ submission, onClear }) {
  // Show the latest three projects from the database (falls back to the built-in list).
  const [projects, setProjects] = useState([]);
  useEffect(() => {
    let active = true;
    projectApi.list().then((result) => {
      if (!active) return;
      if (Array.isArray(result) && result.length > 0) {
        setProjects(result.slice(0, 3).map((p) => ({ id: p._id, title: p.title, category: p.completion ? formatDate(p.completion) : "Project" })));
      } else {
        setProjects(fallbackProjects);
      }
    });
    return () => { active = false; };
  }, []);

  return (
    <>
      {submission && (
        <section className="receipt" aria-labelledby="receipt-title">
          <p className="eyebrow">MESSAGE SENT</p>
          <h2 id="receipt-title">Thank you! Your message was saved.</h2>
          <p role="status">Your message was stored in the database. Here is a copy of what you sent.</p>
          <dl className="receipt-data">
            <div><dt>First Name</dt><dd>{submission.firstName}</dd></div>
            <div><dt>Last Name</dt><dd>{submission.lastName}</dd></div>
            <div><dt>Contact Number</dt><dd>{submission.contactNumber}</dd></div>
            <div><dt>Email Address</dt><dd>{submission.email}</dd></div>
            <div className="receipt-message"><dt>Message</dt><dd>{submission.message}</dd></div>
          </dl>
          <button className="button secondary" type="button" onClick={onClear}>Close</button>
        </section>
      )}
      <section className="hero">
        <div>
          <p className="eyebrow">HELLO, I’M JIHYUN KIM</p>
          <h1>{profile.headline}</h1>
          <p className="hero-copy">{profile.introduction}</p>
          <div className="button-row">
            <Link className="button" to="/about">Get to know me <span aria-hidden="true">↗</span></Link>
            <Link className="button secondary" to="/project">Explore my projects</Link>
          </div>
          <p className="quiet-line">{profile.location} · {profile.coop}</p>
        </div>
        <aside className="hero-note" aria-label="Professional focus">
          <p className="eyebrow">MY APPROACH</p>
          <p className="note-title">Understand.<br />Build.<br />Improve.</p>
          <div className="note-divider" />
          <p>I bring a people-first perspective to technical learning.</p>
          <div className="tags"><span>Web</span><span>Data</span><span>User needs</span></div>
        </aside>
      </section>
      <section className="mission">
        <p className="eyebrow">MISSION</p>
        <h2>Useful technology starts with a clear purpose.</h2>
        <p>{profile.mission}</p>
      </section>
      <section className="section">
        <div className="section-heading"><div><p className="eyebrow">SELECTED WORK</p><h2>Projects &amp; coursework</h2></div><Link to="/project">See the details →</Link></div>
        <div className="preview-grid">
          {projects.map((project, index) => (
            <Link key={project.id} to="/project" className="preview-card">
              <span className="card-number">0{index + 1}</span>
              <h3>{project.title}</h3>
              <p>{project.category}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
