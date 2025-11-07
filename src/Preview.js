import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

// Word-like resume preview component (photo removed, Back button added)
// Reads from location.state first, then falls back to localStorage key 'portfolio_preview' or 'portfolio_data'
// Includes a print button and a Back button to return to the builder.

export default function Preview() {
  const location = useLocation();
  const navigate = useNavigate();
  const [data, setData] = useState(null);

  useEffect(() => {
    // Prefer location.state (when navigate passed state); fallback to localStorage preview key
    if (location?.state) {
      setData(location.state);
      return;
    }
    try {
      const raw = localStorage.getItem("portfolio_preview") || localStorage.getItem("portfolio_data");
      if (raw) setData(JSON.parse(raw));
    } catch (err) {
      console.warn("Failed to read preview data", err);
    }
  }, [location]);

  if (!data) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-3xl w-full bg-white rounded-lg shadow p-8 text-center">
          <h2 className="text-xl font-semibold">No preview data found</h2>
          <p className="text-slate-600 mt-3">Use the Portfolio Builder and click <strong>Preview Resume</strong> to see the formatted resume here.</p>
          <div className="mt-6 flex justify-center gap-3">
            <button onClick={() => navigate(-1)} className="px-4 py-2 rounded-md border bg-white">Back</button>
          </div>
        </div>
      </div>
    );
  }

  const {
    profile = {},
    skills = [],
    experiences = [],
    education = [],
    projects = [],
    heroImage,
    aiBackground,
    appearance = {}
  } = data;

  // Helper renderers
  const renderContact = () => (
    <div className="flex flex-wrap gap-4 text-sm text-slate-700">
      {profile.email && <div>{profile.email}</div>}
      {profile.phone && <div>{profile.phone}</div>}
      {profile.location && <div>{profile.location}</div>}
      {profile.linkedin && <div><a href={profile.linkedin} target="_blank" rel="noreferrer" className="underline">LinkedIn</a></div>}
      {profile.website && <div><a href={profile.website} target="_blank" rel="noreferrer" className="underline">Website</a></div>}
    </div>
  );

  const heroStyle = (() => {
    if (appearance?.heroBackground?.startsWith("ai-")) {
      const preset = (aiBackground && aiBackground.preset) || appearance.heroBackground.replace("ai-", "") || "neon";
      if (preset === "neon") return { background: 'linear-gradient(90deg,#0f172a,#5b21b6 40%, #7c3aed 100%)' };
      if (preset === "softGradient") return { background: 'linear-gradient(90deg,#eef2ff,#e0e7ff)' };
      if (preset === "blobs") return { background: 'linear-gradient(90deg,#f1f5f9,#eef2ff)' };
    }
    if (heroImage) return { backgroundImage: `url(${heroImage})`, backgroundSize: 'cover', backgroundPosition: 'center' };
    return { background: 'transparent' };
  })();

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-4xl mx-auto bg-white shadow-lg print:shadow-none print:border-none rounded-md overflow-hidden">
        {/* Header / Hero */}
        <div className="w-full" style={heroStyle}>
          <div className="backdrop-filter backdrop-blur-sm bg-white/60 dark:bg-black/10" style={{ padding: 28 }}>
            <div className="flex items-center gap-6">
              {/* Left: name/title/contact (photo intentionally removed) */}
              <div className="flex-1">
                <h1 className="text-3xl font-serif font-bold text-slate-900">{profile.name || "Your Name"}</h1>
                <div className="text-lg text-slate-700 mt-1">{profile.title || "Professional Title"}</div>
                <div className="mt-3">{renderContact()}</div>
              </div>

              <div className="flex-shrink-0 text-right flex flex-col gap-2">
                <div className="flex gap-2">
                  <button onClick={() => navigate(-1)} className="px-4 py-2 rounded-md border bg-white text-sm">Back</button>
                  <button onClick={() => window.print()} className="px-4 py-2 rounded-md border text-sm bg-white">Print / Save PDF</button>
                </div>
              </div>
            </div>

            {profile.summary && (
              <div className="mt-6 text-slate-800 text-sm leading-relaxed font-serif">
                {profile.summary}
              </div>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-8">
          {/* Left column: Skills & Education (narrow) */}
          <aside className="md:col-span-1">
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-slate-700 tracking-wider">SKILLS</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {skills.length > 0 ? skills.map((s) => (
                  <span key={s} className="text-xs px-2 py-1 border rounded-sm bg-slate-50">{s}</span>
                )) : <div className="text-slate-500 text-sm">No skills added</div>}
              </div>
            </div>

            <div className="mb-6">
              <h3 className="text-sm font-semibold text-slate-700 tracking-wider">EDUCATION</h3>
              <div className="mt-3 space-y-3">
                {education.length > 0 ? education.map((ed) => (
                  <div key={ed.id}>
                    <div className="font-medium text-sm">{ed.degree || "Degree"}</div>
                    <div className="text-xs text-slate-600">{ed.school} • {ed.year}</div>
                  </div>
                )) : <div className="text-slate-500 text-sm">No education added</div>}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-700 tracking-wider">CONTACT</h3>
              <div className="mt-3 text-sm text-slate-700 space-y-1">
                {profile.email && <div>{profile.email}</div>}
                {profile.phone && <div>{profile.phone}</div>}
                {profile.location && <div>{profile.location}</div>}
              </div>
            </div>
          </aside>

          {/* Right column: Experience & Projects (wide) */}
          <main className="md:col-span-2">
            <section className="mb-6">
              <h2 className="text-lg font-semibold text-slate-800">EXPERIENCE</h2>
              <div className="mt-3 space-y-4">
                {experiences.length > 0 ? experiences.map((ex) => (
                  <div key={ex.id} className="">
                    <div className="flex items-baseline justify-between">
                      <div>
                        <div className="font-medium text-slate-800">{ex.role || 'Role'}</div>
                        <div className="text-sm text-slate-600">{ex.company}</div>
                      </div>
                      <div className="text-sm text-slate-600">{ex.start} — {ex.end || 'Present'}</div>
                    </div>
                    {ex.desc && <p className="text-sm text-slate-700 mt-2 leading-relaxed">{ex.desc}</p>}
                  </div>
                )) : <div className="text-slate-500">No experience added</div>}
              </div>
            </section>

            <section className="mb-6">
              <h2 className="text-lg font-semibold text-slate-800">PROJECTS</h2>
              <div className="mt-3 space-y-4">
                {projects.length > 0 ? projects.map((p) => (
                  <div key={p.id}>
                    <div className="flex items-center justify-between">
                      <div className="font-medium text-slate-800">{p.title}</div>
                      {p.link && <a href={p.link} target="_blank" rel="noreferrer" className="text-sm underline">Live</a>}
                    </div>
                    {p.desc && <div className="text-sm text-slate-700 mt-1">{p.desc}</div>}
                    {p.tech && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {p.tech.split(',').map(t => t.trim()).filter(Boolean).map(t => (
                          <span key={t} className="text-xs px-2 py-1 border rounded-sm bg-slate-50">{t}</span>
                        ))}
                      </div>
                    )}
                  </div>
                )) : <div className="text-slate-500">No projects added</div>}
              </div>
            </section>

            {/* Extra spacing for print friendliness */}
            <div style={{ height: 12 }} />
          </main>
        </div>
      </div>

      <div className="max-w-4xl mx-auto mt-6 text-xs text-slate-500 text-center">
        This preview is generated from the builder inputs. Use the <strong>Print / Save PDF</strong> button to export a Word-like resume. Use <strong>Back</strong> to return to the Builder.
      </div>
    </div>
  );
}
