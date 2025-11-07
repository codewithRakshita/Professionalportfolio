import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ProtfolioImagePicker from "./ProtfolioImagePicker"; // keep same filename

export default function Portfolio() {
  const location = useLocation();
  const navigate = useNavigate();
  const [data, setData] = useState(null);

  useEffect(() => {
    if (location && location.state) {
      setData(location.state);
      return;
    }
    try {
      const raw = sessionStorage.getItem("portfolio_data");
      if (raw) setData(JSON.parse(raw));
    } catch (err) {
      console.warn("Failed to load portfolio_data", err);
    }
  }, [location]);

  const applySelectedImage = (imageUrl) => {
    const newData = { ...data, heroImage: imageUrl };
    setData(newData);
    try {
      sessionStorage.setItem("portfolio_data", JSON.stringify(newData));
    } catch (err) {
      console.warn("Failed to save portfolio_data", err);
    }
  };

  const goTo = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50">
        <div className="max-w-2xl bg-white rounded-xl p-6 shadow">
          <h2 className="text-lg font-semibold">No portfolio found</h2>
          <p className="text-sm text-slate-500 mt-2">Open the Builder and click "Generate Portfolio".</p>
          <div className="mt-4">
            <button onClick={() => navigate("/builder")} className="px-4 py-2 bg-indigo-600 text-white rounded">Open Builder</button>
          </div>
        </div>
      </div>
    );
  }

  const { profile = {}, skills = [], experiences = [], education = [], projects = [], photoBase64, template = "modern" } = data;
  const isModern = template === "modern";
  const accent = isModern ? "text-indigo-600" : "text-emerald-700";
  const accentBg = isModern ? "bg-indigo-50" : "bg-emerald-50";

  const initials = (profile?.name || "P").split(" ").map(s => s[0]).join("").slice(0,2).toUpperCase();

  const Nav = () => (
    <nav className="fixed top-4 left-0 right-0 z-40">
      <div className="max-w-5xl mx-auto flex items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${isModern ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700"}`}>{initials}</div>
          <div>
            <div className={`text-sm font-semibold ${isModern ? "text-slate-800" : "text-slate-900"}`}>{profile?.name}</div>
            <div className="text-xs text-slate-500">{profile?.title}</div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button onClick={() => goTo("home")} className="text-sm hover:underline">Home</button>
          <button onClick={() => goTo("skills")} className="text-sm hover:underline">Skills</button>
          <button onClick={() => goTo("projects")} className="text-sm hover:underline">Projects</button>
          <button onClick={() => goTo("about")} className="text-sm hover:underline">About</button>
          <button onClick={() => window.print()} className={`px-3 py-1 rounded text-sm ${isModern ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700"}`}>Print</button>
        </div>
      </div>
    </nav>
  );

  return (
    <div className={`min-h-screen ${isModern ? "bg-gradient-to-b from-white to-slate-50" : "bg-white"}`}>
      <Nav />
      <header id="home" className="pt-28 pb-8">
        <div className="max-w-5xl mx-auto px-4">
          <div className="rounded-lg overflow-hidden shadow-sm">
            {data?.heroImage ? (
              <img src={data.heroImage} alt={profile?.name ? `${profile.name} — hero image` : "hero image"} className="w-full h-64 object-cover rounded" />
            ) : (
              <div className="w-full h-64 rounded bg-slate-100 flex items-center justify-between gap-6 px-6">
                <div className="flex items-center gap-6">
                  <div className="w-32 h-32 rounded-full bg-white flex items-center justify-center text-2xl font-bold text-slate-700 shadow">{initials}</div>
                  <div>
                    <h1 className="text-3xl font-bold text-slate-900">{profile?.name || "Your Name"}</h1>
                    <p className="text-sm text-slate-600 mt-1">{profile?.title || "Your Title"}</p>
                    <p className="text-sm text-slate-500 mt-2 max-w-xl">{profile?.summary || "Add a short summary in the Builder to show here."}</p>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <div className="flex items-center gap-2">
                    <ProtfolioImagePicker onSelect={(url) => applySelectedImage(url)} initialQuery={profile?.title || "developer portrait"} />
                    <button onClick={() => {
                      const newData = { ...data };
                      delete newData.heroImage;
                      setData(newData);
                      try { sessionStorage.setItem("portfolio_data", JSON.stringify(newData)); } catch (err) {}
                    }} className="px-3 py-1 bg-gray-100 rounded text-sm">Remove</button>
                  </div>
                  <div className="text-xs text-slate-500">Pick a hero image to personalize your portfolio</div>
                </div>
              </div>
            )}
          </div>

          {data?.heroImage && (
            <div className="mt-4 flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-slate-900">{profile?.name || "Your Name"}</h1>
                <p className="text-sm text-slate-600 mt-1">{profile?.title}</p>
              </div>

              <div className="flex items-center gap-3">
                <ProtfolioImagePicker onSelect={(url) => applySelectedImage(url)} initialQuery={profile?.title || "developer portrait"} />
                <button onClick={() => navigate("/builder")} className="px-3 py-1 bg-slate-100 rounded text-sm">Edit</button>
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pb-20 space-y-12">
        {/* Skills */}
        <section id="skills" className="pt-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold">Skills</h2>
            <div className="text-sm text-slate-500">What I work with</div>
          </div>

          <div className="mt-4 flex flex-wrap gap-3">
            {skills.length ? skills.map((s) => (
              <span key={s} className={`px-3 py-1 rounded-full text-sm ${accentBg} ${isModern ? "text-indigo-700" : "text-emerald-700"}`}>{s}</span>
            )) : <div className="text-sm text-slate-500">No skills listed</div>}
          </div>
        </section>

        {/* Projects */}
        <section id="projects">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold">Projects</h2>
            <div className="text-sm text-slate-500">Real work, real results</div>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            {projects.length ? projects.map((p) => (
              <div key={p.id} className={`border rounded-lg p-4 shadow-sm ${isModern ? "" : "bg-white"}`}>
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <div className="font-semibold text-lg">{p.title}</div>
                    <div className="text-sm text-slate-600 mt-1">{p.desc}</div>
                    {p.tech && <div className="text-xs mt-2 text-slate-500">Tech: {p.tech}</div>}
                  </div>
                  {p.link && <a href={p.link} target="_blank" rel="noreferrer" className={`text-sm ${accent} underline`}>View</a>}
                </div>
              </div>
            )) : <div className="text-sm text-slate-500">No projects added yet</div>}
          </div>
        </section>

        {/* About (Experience & Education) */}
        <section id="about">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-xl font-semibold mb-3">Experience</h3>
              <div className="space-y-3">
                {experiences.length ? experiences.map(ex => (
                  <div key={ex.id} className="p-3 border rounded">
                    <div className="flex justify-between">
                      <div>
                        <div className="font-semibold">{ex.role}</div>
                        <div className="text-sm text-slate-600">{ex.company}</div>
                      </div>
                      <div className="text-sm text-slate-500">{ex.start} — {ex.end}</div>
                    </div>
                    {ex.desc && <p className="mt-2 text-sm text-slate-600">{ex.desc}</p>}
                  </div>
                )) : <div className="text-sm text-slate-500">No experience yet</div>}
              </div>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-3">Education</h3>
              <div className="space-y-3">
                {education.length ? education.map(ed => (
                  <div key={ed.id} className="p-3 border rounded">
                    <div className="font-semibold">{ed.degree}</div>
                    <div className="text-sm text-slate-600">{ed.school} • {ed.year}</div>
                  </div>
                )) : <div className="text-sm text-slate-500">No education yet</div>}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t py-6 mt-8">
        <div className="max-w-5xl mx-auto px-4 flex justify-between items-center text-sm text-slate-500">
          <div>Built with Resume Builder • Template: {template}</div>
          <div>
            {profile?.email && <a href={`mailto:${profile.email}`} className="underline mr-3">Email</a>}
            <button onClick={() => navigate("/builder")} className="text-sm underline">Edit</button>
          </div>
        </div>
      </footer>
    </div>
  );
}
