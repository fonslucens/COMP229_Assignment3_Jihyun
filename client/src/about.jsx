import { Link } from "react-router-dom";
import { profile } from "./data/portfolio.js";
// Imported images get a content hash in their file name after `vite build`,
// so the browser can cache them for a long time (see server/express.js).
import portraitJpg from "./assets/portrait.jpg";
import portrait480 from "./assets/portrait-480.webp";
import portrait800 from "./assets/portrait-800.webp";

export default function About() {
  return (
    <section className="section">
      <p className="eyebrow">ABOUT ME</p>
      <div className="about-grid">
        <div>
          <h1>{profile.name}</h1>
          <p className="lead">{profile.role}</p>
          {profile.aboutParagraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          {/* Assignment 4 CI/CD demo: new content added on the feature/about-update branch. */}
          <p className="update-note">
            <strong>Latest update (December 2026):</strong> this site is now tested with unit tests and
            Cypress end-to-end tests. Each change is checked automatically on GitHub and deployed to
            Render as soon as it is merged into the main branch.
          </p>
          <div className="button-row">
            <a className="button" href={profile.resume} target="_blank" rel="noreferrer">View résumé (PDF)</a>
            <Link className="button secondary" to="/contact">Contact me</Link>
          </div>
        </div>
        <figure className="portrait-frame">
          {/* This is the actual portrait supplied by Jihyun, not a generated image. */}
          {/* Performance: small WebP files (43 KB / 116 KB) instead of the original 735 KB JPEG.
              The browser picks the size it needs; older browsers fall back to the JPEG. */}
          <picture>
            <source type="image/webp" srcSet={`${portrait480} 480w, ${portrait800} 800w`} sizes="(max-width: 720px) 390px, 420px" />
            <img className="portrait" src={portraitJpg} alt={`Portrait of ${profile.name}`} width="800" height="1000" decoding="async" />
          </picture>
          <figcaption>{profile.name}</figcaption>
        </figure>
      </div>
      <div className="about-values">
        <article><h2>Technical foundations</h2><p>JavaScript, HTML/CSS, Oracle SQL, Python, and C# through projects and coursework.</p></article>
        <article><h2>People &amp; communication</h2><p>Korean and English communication, international customer service, and collaborative learning.</p></article>
        <article><h2>Where I’m heading</h2><p>Fintech, data-informed products, business systems, and useful web applications.</p></article>
      </div>
    </section>
  );
}
