import { lazy, Suspense, useState } from "react";
import { Routes, Route, Link } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import Home from "./components/Home.jsx";
import About from "./src/about.jsx";
import AdminRoute from "./src/lib/AdminRoute.jsx";
import { AuthProvider } from "./src/lib/AuthContext.jsx";

// Performance (lazy loading / code splitting): Home and About (the pages most visitors open
// first) are loaded right away; the other pages are downloaded only when the visitor opens
// them, so the first page needs less JavaScript.
const Projects = lazy(() => import("./src/project.jsx"));
const Education = lazy(() => import("./src/education.jsx"));
const Services = lazy(() => import("./src/services.jsx"));
const Contact = lazy(() => import("./src/contact.jsx"));
const Signup = lazy(() => import("./src/user/Signup.jsx"));
const Signin = lazy(() => import("./src/user/Signin.jsx"));
const Messages = lazy(() => import("./src/admin/Messages.jsx"));

export default function MainRouter() {
  // The message saved from the Contact form, shown once on Home as a receipt.
  const [submission, setSubmission] = useState(null);

  return (
    <AuthProvider>
      <Layout />
      <main id="main-content" className="page-shell">
        <Suspense fallback={<p className="loading section">Loading page…</p>}>
          <Routes>
            <Route path="/" element={<Home submission={submission} onClear={() => setSubmission(null)} />} />
            <Route path="/about" element={<About />} />
            <Route path="/project" element={<Projects />} />
            <Route path="/education" element={<Education />} />
            <Route path="/services" element={<Services />} />
            <Route path="/contact" element={<Contact onCapture={setSubmission} />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/signin" element={<Signin />} />
            <Route path="/admin/messages" element={<AdminRoute><Messages /></AdminRoute>} />
            <Route path="*" element={
              <section className="section">
                <p className="eyebrow">404</p>
                <h1>Page not found</h1>
                <p>This route does not exist.</p>
                <Link className="button" to="/">Back to Home</Link>
              </section>
            } />
          </Routes>
        </Suspense>
      </main>
      <footer className="site-footer">
        <span>Jihyun Kim · Software &amp; Data</span>
        <span>Built with React · COMP 229</span>
      </footer>
    </AuthProvider>
  );
}
