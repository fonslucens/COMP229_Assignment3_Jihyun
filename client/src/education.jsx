import RecordManager, { formatDate } from "../components/RecordManager.jsx";
import qualificationApi from "./api/api-qualification.js";

// Education & Qualifications now come from MongoDB (/api/qualifications).
export default function Education() {
  return (
    <section className="section">
      <p className="eyebrow">EDUCATION &amp; QUALIFICATIONS</p>
      <h1>A foundation that keeps growing.</h1>
      <p className="lead">From healthcare to software engineering, with attention to people and detail throughout.</p>
      <RecordManager
        api={qualificationApi}
        singular="Qualification"
        plural="qualifications"
        idPrefix="qualification"
        renderItem={(item) => {
          const done = item.completion && new Date(item.completion) <= new Date();
          return (
            <article className="education-item">
              <div>
                {item.completion && <p className="education-date">{formatDate(item.completion)}</p>}
                <span className="status-tag">{item.completion ? (done ? "Completed" : "Expected") : "Qualification"}</span>
              </div>
              <div>
                <h2>{item.title}</h2>
                <p>{item.description}</p>
              </div>
            </article>
          );
        }}
      />
    </section>
  );
}
