// src/Builder.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ProtfolioImagePicker from "./ProtfolioImagePicker";

export default function Builder() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState({
    name: "",
    title: "",
    email: "",
    phone: "",
    location: "",
    linkedin: "",
    website: "",
    summary: "",
  });

  const [template, setTemplate] = useState("modern");
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState("");
  const [experiences, setExperiences] = useState([]);
  const [education, setEducation] = useState([]);
  const [projects, setProjects] = useState([]);
  const [projDraft, setProjDraft] = useState({ title: "", link: "", desc: "", tech: "" });
  const [activeSection, setActiveSection] = useState("profile");

  const [photoBase64, setPhotoBase64] = useState(null);
  const [heroImage, setHeroImage] = useState(null);
  const [aiBackground, setAiBackground] = useState({ enabled: false, preset: "neon" });
  const [colorScheme, setColorScheme] = useState("indigo");
  const [fontFamily, setFontFamily] = useState("inter");

  // Load saved data from localStorage on mount (persistent)
  useEffect(() => {
    try {
      const raw = localStorage.getItem("portfolio_data");
      if (raw) {
        const d = JSON.parse(raw);
        if (d.profile) setProfile(d.profile);
        if (Array.isArray(d.skills)) setSkills(d.skills);
        if (Array.isArray(d.experiences)) setExperiences(d.experiences);
        if (Array.isArray(d.education)) setEducation(d.education);
        if (Array.isArray(d.projects)) setProjects(d.projects);
        if (d.photoBase64) setPhotoBase64(d.photoBase64);
        if (d.heroImage) setHeroImage(d.heroImage);
        if (d.aiBackground) setAiBackground(d.aiBackground);
        if (d.template) setTemplate(d.template);
        if (d.colorScheme) setColorScheme(d.colorScheme);
        if (d.fontFamily) setFontFamily(d.fontFamily);
      }
    } catch (err) {
      console.warn("Failed to load saved portfolio (localStorage)", err);
    }
  }, []);

  // Autosave on change so everything is persisted "forever" until user changes it
  useEffect(() => {
    const data = {
      profile,
      skills,
      experiences,
      education,
      projects,
      photoBase64,
      heroImage,
      aiBackground,
      template,
      colorScheme,
      fontFamily,
      appearance: {
        template,
        colorScheme,
        fontFamily,
        heroBackground: aiBackground.enabled ? `ai-${aiBackground.preset}` : heroImage ? 'custom-image' : 'default'
      }
    };
    try {
      localStorage.setItem("portfolio_data", JSON.stringify(data));
    } catch (err) {
      console.warn("Autosave failed", err);
    }
  }, [profile, skills, experiences, education, projects, photoBase64, heroImage, aiBackground, template, colorScheme, fontFamily]);

  // Form handlers
  const updateProfile = (field, value) => setProfile((p) => ({ ...p, [field]: value }));

  const addSkill = () => {
    const v = skillInput.trim();
    if (!v) return setSkillInput("");
    setSkills((s) => (s.includes(v) ? s : [...s, v]));
    setSkillInput("");
  };
  const removeSkill = (s) => setSkills((arr) => arr.filter((x) => x !== s));

  const addExperience = () => setExperiences((arr) => [...arr, { id: Date.now(), role: "", company: "", start: "", end: "", desc: "" }]);
  const updateExperience = (id, field, value) => setExperiences((arr) => arr.map((ex) => (ex.id === id ? { ...ex, [field]: value } : ex)));
  const removeExperience = (id) => setExperiences((arr) => arr.filter((ex) => ex.id !== id));

  const addEducation = () => setEducation((arr) => [...arr, { id: Date.now(), degree: "", school: "", year: "" }]);
  const updateEducation = (id, field, value) => setEducation((arr) => arr.map((ed) => (ed.id === id ? { ...ed, [field]: value } : ed)));
  const removeEducation = (id) => setEducation((arr) => arr.filter((ed) => ed.id !== id));

  const addProject = () => {
    const t = projDraft.title.trim();
    if (!t) return;
    setProjects((arr) => [...arr, { ...projDraft, id: Date.now() }]);
    setProjDraft({ title: "", link: "", desc: "", tech: "" });
  };
  const removeProject = (id) => setProjects((arr) => arr.filter((p) => p.id !== id));
  const updateProjDraft = (k, v) => setProjDraft((d) => ({ ...d, [k]: v }));

  // File handlers
  const handlePhotoFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhotoBase64(reader.result);
    reader.readAsDataURL(file);
  };

  const handleHeroFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setHeroImage(reader.result);
      setAiBackground((a) => ({ ...a, enabled: false }));
    };
    reader.readAsDataURL(file);
  };

  const setHeroFromUrl = (url) => {
    setHeroImage(url);
    setAiBackground((a) => ({ ...a, enabled: false }));
  };

  // Calculate progress properly
  const calculateProgress = () => {
    const sections = [
      profile.name && profile.title, // Profile completed
      skills.length > 0, // Skills completed
      experiences.length > 0 || education.length > 0, // Experience OR Education completed
      projects.length > 0 // Projects completed
    ];
    const completedSections = sections.filter(Boolean).length;
    return {
      percentage: (completedSections / 4) * 100,
      completed: completedSections,
      total: 4
    };
  };

  const progress = calculateProgress();

  // Save and navigate
  const generatePortfolio = () => {
    const data = {
      profile,
      skills,
      experiences,
      education,
      projects,
      photoBase64,
      heroImage,
      aiBackground,
      template,
      colorScheme,
      fontFamily,
      appearance: {
        template,
        colorScheme,
        fontFamily,
        heroBackground: aiBackground.enabled ? `ai-${aiBackground.preset}` : heroImage ? 'custom-image' : 'default'
      }
    };
    try {
      // Persist permanently
      localStorage.setItem("portfolio_data", JSON.stringify(data));
      navigate("/portfolio", { state: data });
    } catch (err) {
      console.warn("Could not save portfolio_data", err);
    }
  };

  // Preview handler: saves preview snapshot and opens preview route in a new tab
  const previewPortfolio = () => {
    const data = {
      profile,
      skills,
      experiences,
      education,
      projects,
      photoBase64,
      heroImage,
      aiBackground,
      template,
      colorScheme,
      fontFamily,
      appearance: {
        template,
        colorScheme,
        fontFamily,
        heroBackground: aiBackground.enabled ? `ai-${aiBackground.preset}` : heroImage ? 'custom-image' : 'default'
      }
    };
    try {
      // Save a preview snapshot (separate key so it doesn't overwrite the main saved data until user generates)
      localStorage.setItem("portfolio_preview", JSON.stringify(data));
      // Open preview route in a new tab. The preview page should read from 'portfolio_preview' when present.
      window.open("/preview", "_blank");
    } catch (err) {
      console.warn("Preview failed", err);
    }
  };


  const downloadJSON = () => {
    const data = { profile, skills, experiences, education, projects, template, colorScheme, fontFamily };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(profile.name || "resume").replace(/\s+/g, "_")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const navigationItems = [
    { id: "profile", label: "Profile", icon: "👤" },
    { id: "appearance", label: "Appearance", icon: "🎨" },
    { id: "skills", label: "Skills", icon: "⚡" },
    { id: "experience", label: "Experience", icon: "💼" },
    { id: "education", label: "Education", icon: "🎓" },
    { id: "projects", label: "Projects", icon: "🚀" }
  ];

  const colorSchemes = [
    { id: "indigo", name: "Indigo", primary: "bg-indigo-600", secondary: "bg-indigo-500" },
    { id: "blue", name: "Blue", primary: "bg-blue-600", secondary: "bg-blue-500" },
    { id: "emerald", name: "Emerald", primary: "bg-emerald-600", secondary: "bg-emerald-500" },
    { id: "rose", name: "Rose", primary: "bg-rose-600", secondary: "bg-rose-500" },
    { id: "amber", name: "Amber", primary: "bg-amber-600", secondary: "bg-amber-500" },
    { id: "purple", name: "Purple", primary: "bg-purple-600", secondary: "bg-purple-500" }
  ];

  const fontFamilies = [
    { id: "inter", name: "Inter", class: "font-sans" },
    { id: "serif", name: "Serif", class: "font-serif" },
    { id: "mono", name: "Mono", class: "font-mono" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-white to-slate-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Portfolio Builder</h1>
              <p className="text-slate-600 mt-2">Create your professional portfolio in minutes</p>
            </div>

            <div className="flex items-center gap-4">
              <select
                value={template}
                onChange={(e) => setTemplate(e.target.value)}
                className="border border-slate-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="modern">Modern</option>
                <option value="classic">Classic</option>
                <option value="minimal">Minimal</option>
              </select>

              <div className="flex gap-2">
                <button
                  onClick={downloadJSON}
                  className="hidden md:inline-flex items-center gap-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-lg font-medium transition-colors duration-200"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Export JSON
                </button>

                {/* NEW: Preview Resume button */}
                <button
                  onClick={previewPortfolio}
                  className="hidden md:inline-flex items-center gap-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-lg font-medium transition-colors duration-200"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.277A2 2 0 0122 9.618V18a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 011.277-1.847L13 2v6l-4 2v6l6-4z" />
                  </svg>
                  Preview Resume
                </button>

                <button
                  onClick={generatePortfolio}
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-6 py-2 rounded-lg font-semibold transition-all duration-200 transform hover:scale-105 shadow-lg"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Generate Portfolio
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <aside className="lg:col-span-1">
            <nav className="bg-white rounded-2xl shadow-sm border p-4 sticky top-8">
              <div className="space-y-2">
                {navigationItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveSection(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200 ${
                      activeSection === item.id
                        ? "bg-indigo-50 text-indigo-700 border border-indigo-200"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    <span className="text-lg">{item.icon}</span>
                    <span className="font-medium">{item.label}</span>
                  </button>
                ))}
              </div>

              <div className="mt-8 p-4 bg-slate-50 rounded-xl">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-slate-700">Progress</span>
                  <span className="text-sm text-slate-500">
                    {progress.completed}/{progress.total}
                  </span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div
                    className="bg-green-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${progress.percentage}%` }}
                  ></div>
                </div>
                <p className="text-xs text-slate-500 mt-2">
                  {progress.completed === progress.total ? (
                    "🎉 All sections complete! Ready to generate your portfolio."
                  ) : (
                    "Complete key sections to unlock your portfolio"
                  )}
                </p>
              </div>
            </nav>
          </aside>

          <div className="lg:col-span-3 space-y-6">
            {/* Profile Section */}
            {activeSection === "profile" && (
              <section className="bg-white rounded-2xl shadow-sm border p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
                    <span className="text-lg">👤</span>
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-slate-900">Personal Information</h2>
                    <p className="text-slate-600">Tell us about yourself</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Full Name *</label>
                      <input
                        value={profile.name}
                        onChange={(e) => updateProfile("name", e.target.value)}
                        placeholder="John Doe"
                        className="w-full border border-slate-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Professional Title *</label>
                      <input
                        value={profile.title}
                        onChange={(e) => updateProfile("title", e.target.value)}
                        placeholder="Senior Frontend Developer"
                        className="w-full border border-slate-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
                      <input
                        value={profile.email}
                        onChange={(e) => updateProfile("email", e.target.value)}
                        placeholder="john@example.com"
                        className="w-full border border-slate-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Phone</label>
                      <input
                        value={profile.phone}
                        onChange={(e) => updateProfile("phone", e.target.value)}
                        placeholder="+1 (555) 123-4567"
                        className="w-full border border-slate-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Location</label>
                      <input
                        value={profile.location}
                        onChange={(e) => updateProfile("location", e.target.value)}
                        placeholder="San Francisco, CA"
                        className="w-full border border-slate-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">LinkedIn</label>
                      <input
                        value={profile.linkedin}
                        onChange={(e) => updateProfile("linkedin", e.target.value)}
                        placeholder="https://linkedin.com/in/username"
                        className="w-full border border-slate-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Website</label>
                      <input
                        value={profile.website}
                        onChange={(e) => updateProfile("website", e.target.value)}
                        placeholder="https://yourwebsite.com"
                        className="w-full border border-slate-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Profile Photo</label>
                      <div className="flex items-center gap-4">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handlePhotoFile(e.target.files?.[0])}
                          className="flex-1 border border-slate-300 rounded-xl px-3 py-2"
                        />
                        {photoBase64 ? (
                          <img src={photoBase64} alt="avatar" className="w-16 h-16 rounded-xl object-cover border" />
                        ) : (
                          <div className="w-16 h-16 rounded-xl bg-slate-50 border-2 border-dashed border-slate-200 flex items-center justify-center text-slate-400">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            </svg>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                  <label className="block text-sm font-medium text-slate-700 mb-2">Professional Summary</label>
                  <textarea
                    value={profile.summary}
                    onChange={(e) => updateProfile("summary", e.target.value)}
                    placeholder="Passionate developer with 5+ years of experience in building scalable web applications. Specialized in React, Node.js, and cloud technologies..."
                    rows={4}
                    className="w-full border border-slate-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                  />
                </div>
              </section>
            )}

            {/* Appearance Section */}
            {activeSection === "appearance" && (
              <section className="bg-white rounded-2xl shadow-sm border p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                    <span className="text-lg">🎨</span>
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-slate-900">Appearance & Styling</h2>
                    <p className="text-slate-600">Customize your portfolio's look and feel</p>
                  </div>
                </div>

                <div className="space-y-8">
                  {/* Template Selection */}
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-4">Template Style</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {[
                        { id: "modern", name: "Modern", desc: "Clean layout with gradients and animations", color: "from-indigo-500 to-purple-600" },
                        { id: "classic", name: "Classic", desc: "Professional and traditional layout", color: "from-slate-600 to-slate-800" },
                        { id: "minimal", name: "Minimal", desc: "Simple, clean and elegant design", color: "from-gray-400 to-gray-600" }
                      ].map((tpl) => (
                        <button
                          key={tpl.id}
                          onClick={() => setTemplate(tpl.id)}
                          className={`p-4 rounded-xl border-2 text-left transition-all duration-200 ${
                            template === tpl.id
                              ? "border-indigo-500 bg-indigo-50"
                              : "border-slate-200 hover:border-slate-300"
                          }`}
                        >
                          <div className={`w-full h-20 mb-3 rounded-lg bg-gradient-to-br ${tpl.color} flex items-center justify-center text-white font-bold`}>
                            {tpl.name}
                          </div>
                          <div className="font-medium text-slate-900">{tpl.name}</div>
                          <div className="text-sm text-slate-500 mt-1">{tpl.desc}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Color Scheme */}
                  <div className="pt-6 border-t border-slate-200">
                    <h3 className="text-lg font-semibold text-slate-900 mb-4">Color Scheme</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                      {colorSchemes.map((scheme) => (
                        <button
                          key={scheme.id}
                          onClick={() => setColorScheme(scheme.id)}
                          className={`p-3 rounded-xl border-2 transition-all duration-200 ${
                            colorScheme === scheme.id
                              ? "border-indigo-500 bg-indigo-50"
                              : "border-slate-200 hover:border-slate-300"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-lg ${scheme.primary}`}></div>
                            <div className={`w-8 h-8 rounded-lg ${scheme.secondary}`}></div>
                          </div>
                          <div className="text-sm font-medium text-slate-900 mt-2 text-center">
                            {scheme.name}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Font Family */}
                  <div className="pt-6 border-t border-slate-200">
                    <h3 className="text-lg font-semibold text-slate-900 mb-4">Typography</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {fontFamilies.map((font) => (
                        <button
                          key={font.id}
                          onClick={() => setFontFamily(font.id)}
                          className={`p-4 rounded-xl border-2 text-left transition-all duration-200 ${
                            fontFamily === font.id
                              ? "border-indigo-500 bg-indigo-50"
                              : "border-slate-200 hover:border-slate-300"
                          }`}
                        >
                          <div className={`text-lg font-semibold ${font.class} mb-2`}>
                            {font.name}
                          </div>
                          <div className={`text-sm text-slate-600 ${font.class}`}>
                            The quick brown fox jumps over the lazy dog
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Hero Background */}
                  <div className="pt-6 border-t border-slate-200">
                    <h3 className="text-lg font-semibold text-slate-900 mb-4">Hero Background</h3>

                    <div className="flex gap-4 mb-6">
                      <button
                        onClick={() => {
                          setAiBackground({ enabled: false, preset: "neon" });
                          setHeroImage(null);
                        }}
                        className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                          !aiBackground.enabled && !heroImage
                            ? "bg-indigo-600 text-white"
                            : "bg-slate-200 text-slate-700 hover:bg-slate-300"
                        }`}
                      >
                        Default
                      </button>
                      <button
                        onClick={() => setAiBackground({ enabled: true, preset: "neon" })}
                        className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                          aiBackground.enabled
                            ? "bg-indigo-600 text-white"
                            : "bg-slate-200 text-slate-700 hover:bg-slate-300"
                        }`}
                      >
                        AI Background
                      </button>
                    </div>

                    {!aiBackground.enabled && (
                      <div className="space-y-4">
                        <div className="flex items-center gap-3">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleHeroFile(e.target.files?.[0])}
                            className="flex-1 border border-slate-300 rounded-xl px-3 py-2"
                          />
                          <ProtfolioImagePicker
                            onSelect={setHeroFromUrl}
                            initialQuery={profile?.title || "developer"}
                          />
                          <button
                            onClick={() => setHeroImage(null)}
                            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg font-medium transition-colors duration-200"
                          >
                            Clear
                          </button>
                        </div>

                        <div className="mt-4">
                          <div className="text-sm font-medium text-slate-700 mb-2">Preview</div>
                          <div className="w-full h-40 rounded-xl overflow-hidden border-2 border-slate-200 bg-slate-50 relative">
                            {heroImage ? (
                              <img src={heroImage} alt="hero preview" className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-slate-400">
                                <div className="text-center">
                                  <svg className="w-8 h-8 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                  </svg>
                                  No background selected
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {aiBackground.enabled && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {[
                            { id: "neon", name: "Neon Glow", desc: "Vibrant colors with animated pulses" },
                            { id: "softGradient", name: "Soft Gradient", desc: "Smooth color transitions" },
                            { id: "blobs", name: "Floating Blobs", desc: "Organic shapes in motion" }
                          ].map((style) => (
                            <button
                              key={style.id}
                              onClick={() => setAiBackground({ enabled: true, preset: style.id })}
                              className={`p-4 rounded-xl border-2 text-left transition-all duration-200 ${
                                aiBackground.preset === style.id
                                  ? "border-indigo-500 bg-indigo-50"
                                  : "border-slate-200 hover:border-slate-300"
                              }`}
                            >
                              <div className="w-full h-20 mb-3 rounded-lg overflow-hidden">
                                <AiPreview preset={style.id} />
                              </div>
                              <div className="font-medium text-slate-900">{style.name}</div>
                              <div className="text-sm text-slate-500 mt-1">{style.desc}</div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </section>
            )}

            {/* Skills Section */}
            {activeSection === "skills" && (
              <section className="bg-white rounded-2xl shadow-sm border p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                    <span className="text-lg">⚡</span>
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-slate-900">Skills & Technologies</h2>
                    <p className="text-slate-600">What you're great at</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex gap-3">
                    <input
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && addSkill()}
                      placeholder="Add a skill (e.g., React, TypeScript, UI/UX)"
                      className="flex-1 border border-slate-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                    <button
                      onClick={addSkill}
                      className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition-colors duration-200"
                    >
                      Add
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    {skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-full text-sm font-medium"
                      >
                        {skill}
                        <button
                          onClick={() => removeSkill(skill)}
                          className="text-indigo-500 hover:text-indigo-700 transition-colors duration-200"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                    {skills.length === 0 && (
                      <div className="text-slate-500 text-sm py-4">
                        No skills added yet. Start by adding your first skill above.
                      </div>
                    )}
                  </div>
                </div>
              </section>
            )}

            {/* Experience Section */}
            {activeSection === "experience" && (
              <section className="bg-white rounded-2xl shadow-sm border p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                    <span className="text-lg">💼</span>
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-slate-900">Work Experience</h2>
                    <p className="text-slate-600">Your professional journey</p>
                  </div>
                </div>

                <div className="space-y-6">
                  {experiences.map((exp) => (
                    <div key={exp.id} className="p-4 border border-slate-200 rounded-xl bg-slate-50">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <input
                          value={exp.role}
                          onChange={(e) => updateExperience(exp.id, "role", e.target.value)}
                          placeholder="Job Title"
                          className="border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                        <input
                          value={exp.company}
                          onChange={(e) => updateExperience(exp.id, "company", e.target.value)}
                          placeholder="Company"
                          className="border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <input
                          value={exp.start}
                          onChange={(e) => updateExperience(exp.id, "start", e.target.value)}
                          placeholder="Start Date"
                          className="border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                        <input
                          value={exp.end}
                          onChange={(e) => updateExperience(exp.id, "end", e.target.value)}
                          placeholder="End Date"
                          className="border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                      </div>
                      <textarea
                        value={exp.desc}
                        onChange={(e) => updateExperience(exp.id, "desc", e.target.value)}
                        placeholder="Describe your responsibilities and achievements..."
                        rows={3}
                        className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 mb-3"
                      />
                      <div className="flex justify-end">
                        <button
                          onClick={() => removeExperience(exp.id)}
                          className="text-red-600 hover:text-red-700 text-sm font-medium transition-colors duration-200"
                        >
                          Remove Experience
                        </button>
                      </div>
                    </div>
                  ))}

                  <button
                    onClick={addExperience}
                    className="w-full py-4 border-2 border-dashed border-slate-300 rounded-xl text-slate-500 hover:text-slate-700 hover:border-slate-400 transition-colors duration-200 flex items-center justify-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    Add New Experience
                  </button>
                </div>
              </section>
            )}

            {/* Education Section */}
            {activeSection === "education" && (
              <section className="bg-white rounded-2xl shadow-sm border p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
                    <span className="text-lg">🎓</span>
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-slate-900">Education</h2>
                    <p className="text-slate-600">Your academic background</p>
                  </div>
                </div>

                <div className="space-y-6">
                  {education.map((edu) => (
                    <div key={edu.id} className="p-4 border border-slate-200 rounded-xl bg-slate-50">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <input
                          value={edu.degree}
                          onChange={(e) => updateEducation(edu.id, "degree", e.target.value)}
                          placeholder="Degree or Certification"
                          className="border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                        <input
                          value={edu.school}
                          onChange={(e) => updateEducation(edu.id, "school", e.target.value)}
                          placeholder="Institution"
                          className="border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <input
                          value={edu.year}
                          onChange={(e) => updateEducation(edu.id, "year", e.target.value)}
                          placeholder="Year or Duration"
                          className="border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 w-48"
                        />
                        <button
                          onClick={() => removeEducation(edu.id)}
                          className="text-red-600 hover:text-red-700 text-sm font-medium transition-colors duration-200"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}

                  <button
                    onClick={addEducation}
                    className="w-full py-4 border-2 border-dashed border-slate-300 rounded-xl text-slate-500 hover:text-slate-700 hover:border-slate-400 transition-colors duration-200 flex items-center justify-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    Add New Education
                  </button>
                </div>
              </section>
            )}

            {/* Projects Section */}
            {activeSection === "projects" && (
              <section className="bg-white rounded-2xl shadow-sm border p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
                    <span className="text-lg">🚀</span>
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-slate-900">Projects</h2>
                    <p className="text-slate-600">Showcase your work</p>
                  </div>
                </div>

                {/* Project Form */}
                <div className="bg-slate-50 rounded-xl p-4 mb-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <input
                      value={projDraft.title}
                      onChange={(e) => updateProjDraft("title", e.target.value)}
                      placeholder="Project Title"
                      className="border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                    <input
                      value={projDraft.link}
                      onChange={(e) => updateProjDraft("link", e.target.value)}
                      placeholder="Project URL (optional)"
                      className="border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                  <input
                    value={projDraft.tech}
                    onChange={(e) => updateProjDraft("tech", e.target.value)}
                    placeholder="Technologies used (comma separated)"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 mb-4"
                  />
                  <textarea
                    value={projDraft.desc}
                    onChange={(e) => updateProjDraft("desc", e.target.value)}
                    placeholder="Project description..."
                    rows={3}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 mb-4"
                  />
                  <div className="flex gap-3">
                    <button
                      onClick={addProject}
                      className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors duration-200"
                    >
                      Add Project
                    </button>
                    <button
                      onClick={() => setProjDraft({ title: "", link: "", desc: "", tech: "" })}
                      className="px-6 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg font-medium transition-colors duration-200"
                    >
                      Clear
                    </button>
                  </div>
                </div>

                {/* Projects List */}
                <div className="space-y-4">
                  {projects.map((project) => (
                    <div key={project.id} className="p-4 border border-slate-200 rounded-xl bg-white">
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="text-lg font-semibold text-slate-900">{project.title}</h3>
                        <div className="flex gap-2">
                          {project.link && (
                            <a
                              href={project.link}
                              target="_blank"
                              rel="noreferrer"
                              className="text-indigo-600 hover:text-indigo-700 text-sm font-medium"
                            >
                              View Live
                            </a>
                          )}
                          <button
                            onClick={() => removeProject(project.id)}
                            className="text-red-600 hover:text-red-700 text-sm font-medium"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                      <p className="text-slate-600 mb-3">{project.desc}</p>
                      {project.tech && (
                        <div className="flex flex-wrap gap-2">
                          {project.tech.split(',').map(tech => tech.trim()).filter(Boolean).map(tech => (
                            <span
                              key={tech}
                              className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-medium"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                  {projects.length === 0 && (
                    <div className="text-center py-8 text-slate-500">
                      No projects added yet. Start by adding your first project above.
                    </div>
                  )}
                </div>
              </section>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

// Enhanced AiPreview component
function AiPreview({ preset = "neon" }) {
  if (preset === "neon") {
    return (
      <div className="w-full h-full relative bg-gradient-to-br from-indigo-900 to-purple-900 flex items-center justify-center text-white">
        <div className="absolute inset-0 animate-pulse opacity-50 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
        <div className="relative z-10 text-xs font-medium">Neon Glow</div>
      </div>
    );
  }
  if (preset === "softGradient") {
    return (
      <div className="w-full h-full rounded-sm overflow-hidden bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-xs font-medium text-slate-700">Soft Gradient</div>
      </div>
    );
  }
  // blobs
  return (
    <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-50 relative overflow-hidden flex items-center justify-center">
      <div className="absolute -left-4 -top-4 w-16 h-16 bg-indigo-300 rounded-full opacity-40 animate-pulse"></div>
      <div className="absolute -right-4 -bottom-4 w-20 h-20 bg-purple-300 rounded-full opacity-40 animate-pulse delay-1000"></div>
      <div className="relative z-10 text-xs font-medium text-slate-700">Floating Blobs</div>
    </div>
  );
}
