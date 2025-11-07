// src/Portfolio.jsx
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./Portfolio.css";

/**
 * Portfolio.jsx
 * - Plain CSS (no Tailwind)
 * - Modern, attractive, non-blank defaults
 * - Keeps original data-loading from location.state or localStorage
 */

export default function Portfolio() {
  const location = useLocation();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        if (location?.state) {
          setData(location.state);
          return;
        }

        const raw = localStorage.getItem("portfolio_data");
        if (raw) {
          setData(JSON.parse(raw));
        }
      } catch (err) {
        console.warn("Failed to load portfolio data", err);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [location]);

  const handleBackToBuilder = () => navigate("/builder");

  if (isLoading) {
    return (
      <div className={`page-root ${dark ? "dark" : ""}`}>
        <div className="center-viewport">
          <div className="loader" />
          <p className="muted">Hang tight — loading your portfolio...</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className={`page-root ${dark ? "dark" : ""}`}>
        <header className="topbar minimal">
          <div className="container topbar-inner">
            <div className="brand">
              <div className="logo-square">PB</div>
              <div className="brand-meta">
                <div className="name">Portfolio Builder</div>
                <div className="subtitle muted">Create something beautiful</div>
              </div>
            </div>
            <nav className="nav-links">
              <button
                className="btn small ghost"
                onClick={() => setDark((d) => !d)}
              >
                {dark ? "Light" : "Dark"}
              </button>
              <button className="btn small primary" onClick={handleBackToBuilder}>
                Start Building
              </button>
            </nav>
          </div>
        </header>

        <main className="container empty-cta">
          <div className="cta-card">
            <div className="cta-art">
              <svg
                viewBox="0 0 600 400"
                className="cta-svg"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <linearGradient id="g" x1="0" x2="1">
                    <stop offset="0" stopColor="#e6f3ff" />
                    <stop offset="1" stopColor="#e9f8ff" />
                  </linearGradient>
                </defs>
                <rect width="600" height="400" fill="url(#g)" rx="18" />
                <g transform="translate(40,40)" fill="none" stroke="#cfefff">
                  <rect x="0" y="0" width="200" height="120" rx="10" />
                  <rect x="220" y="0" width="320" height="120" rx="10" />
                  <rect x="0" y="140" width="540" height="200" rx="12" />
                </g>
              </svg>
            </div>

            <div className="cta-content">
              <h1>Create a stunning portfolio</h1>
              <p className="muted">
                Start from the builder — fill in your name, photo, projects and
                skills, and watch this page transform into a professional
                portfolio you can share.
              </p>

              <div className="cta-actions">
                <button
                  className="btn primary large"
                  onClick={handleBackToBuilder}
                >
                  Create Portfolio
                </button>
                <button className="btn ghost" onClick={() => navigate("/")}>
                  Back to Home
                </button>
              </div>

              <div className="sample-showcase">
                <div className="sample-pill">Sample: React • Node • Figma</div>
                <div className="sample-pill">Templates: Modern / Minimal</div>
                <div className="sample-pill">Export: PDF / Share link</div>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const {
    profile = {},
    skills = [],
    experiences = [],
    education = [],
    projects = [],
    photoBase64,
    template = "modern",
  } = data;

  const sampleSkills = [
    "JavaScript",
    "React",
    "HTML & CSS",
    "UI Design",
    "Node.js",
  ];
  const sampleProjects = [
    {
      id: "sample-1",
      title: "Portfolio Builder",
      tech: "React, Node",
      desc: "A responsive portfolio builder with live preview and export to PDF.",
      link: "",
    },
    {
      id: "sample-2",
      title: "Todo App",
      tech: "React, LocalStorage",
      desc: "A small productivity app showcasing state management and design.",
      link: "",
    },
  ];
  const sampleExperience = [
    {
      id: "s-exp-1",
      role: "Frontend Intern",
      company: "Acme Labs",
      start: "Jun 2023",
      end: "Dec 2023",
      desc: "Built UI components and improved performance.",
    },
  ];
  const sampleEducation = [
    { id: "s-edu-1", degree: "B.E. in CS", school: "Your University", year: "2024" },
  ];

  const useSkills = skills.length ? skills : sampleSkills;
  const useProjects = projects.length ? projects : sampleProjects;
  const useExp = experiences.length ? experiences : sampleExperience;
  const useEdu = education.length ? education : sampleEducation;

  const initials = (profile?.name || "You")
    .split(" ")
    .map((s) => s[0] || "")
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const scrollTo = (id) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <div className={`page-root ${dark ? "dark" : ""}`}>
      <header className="topbar">
        <div className="container topbar-inner">
          <div
            className="brand"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            style={{ cursor: "pointer" }}
          >
            <div className="logo-square gradient-glow">{initials}</div>
            <div className="brand-meta">
              <div className="name">{profile?.name || "Your Name"}</div>
              <div className="subtitle muted">{profile?.title || "Your Title"}</div>
            </div>
          </div>

          <nav className="nav-links">
            <button className="link" onClick={() => scrollTo("skills")}>Skills</button>
            <button className="link" onClick={() => scrollTo("projects")}>Projects</button>
            <button className="link" onClick={() => scrollTo("experience")}>Experience</button>
            <button className="link" onClick={() => scrollTo("education")}>Education</button>
            <button className="btn small ghost" onClick={() => setDark((d) => !d)}>
              {dark ? "Light" : "Dark"}
            </button>
            <button className="btn small primary" onClick={handleBackToBuilder}>
              Edit
            </button>
          </nav>
        </div>
      </header>

      <main className="container layout-grid modern">
        {/* HERO */}
        <section className="hero card-hero">
          <div className="hero-decor">
            <svg className="wave" viewBox="0 0 1200 200" preserveAspectRatio="none">
              <path d="M0,80 C150,200 350,0 600,80 C850,160 1050,40 1200,80 L1200 0 L0 0 Z" />
            </svg>
          </div>

          <div className="hero-inner">
            <div className="avatar-block">
              {photoBase64 ? (
                <img alt="avatar" className="avatar" src={photoBase64} />
              ) : (
                <div className="avatar avatar-placeholder gradient-glow">
                  {initials}
                </div>
              )}
            </div>

            <div className="hero-content">
              <h1 className="hero-title">{profile?.name || "Your Name"}</h1>
              <p className="hero-role">
                {profile?.title || "Fullstack Developer / Designer"}
              </p>

              <p className="hero-summary">
                {profile?.summary ||
                  "I design and build delightful digital experiences. I like shipping small iterations and improving them continuously."}
              </p>

              <div className="hero-ctas">
                {profile?.email && (
                  <a className="chip" href={`mailto:${profile.email}`}>
                    Email
                  </a>
                )}
                {profile?.linkedin && (
                  <a
                    className="chip ghost"
                    href={profile.linkedin}
                    target="_blank"
                    rel="noreferrer"
                  >
                    LinkedIn
                  </a>
                )}
                <button className="btn primary" onClick={handleBackToBuilder}>
                  Edit Portfolio
                </button>
                <button className="btn ghost" onClick={() => window.print()}>
                  Print
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* SIDEBAR */}
        <aside className="sidebar card-side">
          <div className="sidebar-inner">
            <div className="side-top">
              <div className="avatar-mini gradient-glow">{initials}</div>
              <div>
                <div className="side-name">{profile?.name || "Your Name"}</div>
                <div className="muted side-title">
                  {profile?.title || "Your Title"}
                </div>
              </div>
            </div>

            <div className="side-info">
              {profile?.email && (
                <div className="side-row">
                  <strong>Email:</strong>{" "}
                  <span className="muted">{profile.email}</span>
                </div>
              )}
              {profile?.phone && (
                <div className="side-row">
                  <strong>Phone:</strong>{" "}
                  <span className="muted">{profile.phone}</span>
                </div>
              )}
              {profile?.location && (
                <div className="side-row">
                  <strong>Location:</strong>{" "}
                  <span className="muted">{profile.location}</span>
                </div>
              )}
              {profile?.website && (
                <div className="side-row">
                  <strong>Site:</strong>{" "}
                  <a
                    className="link"
                    href={profile.website}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {profile.website.replace(/^https?:\/\//, "")}
                  </a>
                </div>
              )}
            </div>

            <div className="side-actions">
              <button
                className="btn"
                onClick={() =>
                  navigator.clipboard?.writeText(window.location.href)
                }
              >
                Share
              </button>
              <button
                className="btn ghost"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              >
                Top
              </button>
            </div>
          </div>
        </aside>

        {/* CONTENT */}
        <section className="content-cards">
          {/* Skills */}
          <div id="skills" className="card section-card">
            <div className="section-head">
              <h3>Skills & Tools</h3>
              <div className="big-emoji">⚡</div>
            </div>

            <div className="skills-grid">
              {useSkills.map((s, i) => (
                <div key={s + i} className="skill-pill">
                  <div className="skill-name">{s}</div>
                  <div
                    className="skill-meter"
                    style={{ width: `${60 + (i * 7) % 40}%` }}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Projects */}
          <div id="projects" className="card section-card">
            <div className="section-head">
              <h3>Featured Projects</h3>
            </div>

            <div className="projects-grid">
              {useProjects.map((proj, idx) => (
                <article
                  key={proj.id || proj.title || idx}
                  className="project-card"
                >
                  <div className="project-top">
                    <div>
                      <h4 className="project-title">{proj.title}</h4>
                      {proj.tech && (
                        <div className="muted project-tech">{proj.tech}</div>
                      )}
                    </div>
                    <div className="project-actions">
                      {proj.link ? (
                        <a
                          className="btn tiny primary"
                          href={proj.link}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Live
                        </a>
                      ) : (
                        <span className="badge">Demo</span>
                      )}
                    </div>
                  </div>
                  <p className="project-desc">
                    {proj.desc ||
                      "Short description of the project, goals, and tech used."}
                  </p>
                </article>
              ))}
            </div>
          </div>

          {/* Experience */}
          <div id="experience" className="card section-card">
            <div className="section-head">
              <h3>Experience</h3>
            </div>

            <div className="stack-list">
              {useExp.map((exp) => (
                <div key={exp.id || exp.role} className="stack-item">
                  <div className="stack-top">
                    <div>
                      <div className="role">{exp.role}</div>
                      <div className="muted company">{exp.company}</div>
                    </div>
                    <div className="muted dates">
                      {exp.start} — {exp.end || "Present"}
                    </div>
                  </div>
                  {exp.desc && <div className="muted desc">{exp.desc}</div>}
                </div>
              ))}
            </div>
          </div>

          {/* Education */}
          <div id="education" className="card section-card">
            <div className="section-head">
              <h3>Education</h3>
            </div>

            <div className="education-grid">
              {useEdu.map((edu) => (
                <div key={edu.id || edu.school} className="edu-card">
                  <div className="edu-title">{edu.degree}</div>
                  <div className="muted edu-school">{edu.school}</div>
                  <div className="muted edu-year">{edu.year}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <div className="muted">
            Built with ❤️ using Portfolio Builder • Template:{" "}
            <strong>{template}</strong>
          </div>
          <div className="footer-actions">
            {profile?.email && (
              <a className="link" href={`mailto:${profile.email}`}>
                Contact
              </a>
            )}
            <button
              className="link"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              Back to top
            </button>
            <button className="link" onClick={handleBackToBuilder}>
              Edit
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
