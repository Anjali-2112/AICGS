"use client";

import React, { useState } from "react";
import {
  GraduationCap,
  BookOpen,
  Compass,
  Award,
  Briefcase,
  Home,
  Building,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  ExternalLink,
  ChevronRight,
  CheckCircle2,
  RefreshCw,
  Info,
  Laptop,
  Users,
  Palette,
  Brain,
  Layers
} from "lucide-react";

// Types corresponding to FastAPI response
interface CourseItem {
  semester: string;
  courses: string[];
}

interface CertificationItem {
  name: string;
  provider: string;
  url: string;
}

interface Roadmap {
  semesters: CourseItem[];
  certifications: CertificationItem[];
}

interface CareerPath {
  id: string;
  title: string;
  path_type: string;
  description: string;
  ideal_environment: string;
  match_reason: string;
  roadmap: Roadmap;
}

interface Recommendations {
  direct_path: CareerPath;
  pivot_path: CareerPath;
  wildcard_path: CareerPath;
}

// Preset suggestions for favorite subjects and hobbies based on majors
const SUGGESTED_SUBJECTS = [
  "Programming", "Calculus", "Genetics", "Cognitive Psychology", 
  "Corporate Finance", "Illustration", "Microeconomics", "Cellular Biology"
];

const SUGGESTED_HOBBIES = [
  "Gaming", "Gardening", "Investing", "Digital Art", 
  "Volunteering", "Blogging", "Building Gadgets", "Graphic Editing"
];

export default function HomeApp() {
  // Navigation & Wizard State
  const [step, setStep] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingStep, setLoadingStep] = useState<string>("");
  const [results, setResults] = useState<Recommendations | null>(null);

  // Form Fields State
  const [major, setMajor] = useState<string>("");
  const [favoriteSubject, setFavoriteSubject] = useState<string>("");
  const [hobby, setHobby] = useState<string>("");
  const [workEnvironment, setWorkEnvironment] = useState<string>("");

  // UI Selection State
  const [activePathKey, setActivePathKey] = useState<"direct_path" | "pivot_path" | "wildcard_path">("direct_path");
  const [hoveredCourse, setHoveredCourse] = useState<string | null>(null);

  // Pre-filled quick selections
  const majorsList = [
    { id: "Computer Science", title: "Computer Science", desc: "Software, algorithms, and systems", icon: Laptop, color: "teal" },
    { id: "Biology", title: "Biology", desc: "Life sciences, research, and healthcare", icon: Brain, color: "sky" },
    { id: "Business", title: "Business & Econ", desc: "Finance, strategy, and management", icon: Briefcase, color: "slate" },
    { id: "Arts", title: "Fine & Digital Arts", desc: "Design, visuals, and expression", icon: Palette, color: "indigo" },
    { id: "Psychology", title: "Psychology", desc: "Human behavior, mind, and counseling", icon: Users, color: "teal" }
  ];

  const handleNext = () => {
    if (step === 1 && !major) return;
    if (step === 2 && (!favoriteSubject || !hobby)) return;
    if (step === 3 && !workEnvironment) return;

    if (step < 3) {
      setStep(step + 1);
    } else {
      submitIntake();
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const simulateLoading = (callback: () => void) => {
    setLoading(true);
    const steps = [
      "Analyzing major alignment...",
      "Intersecting academic history with hobbies...",
      "Scouring database for environment matches...",
      "Assembling career roadmaps..."
    ];

    let currentStep = 0;
    setLoadingStep(steps[0]);

    const interval = setInterval(() => {
      currentStep++;
      if (currentStep < steps.length) {
        setLoadingStep(steps[currentStep]);
      } else {
        clearInterval(interval);
        callback();
      }
    }, 850);
  };

  const submitIntake = async () => {
    simulateLoading(async () => {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
      try {
        const response = await fetch(`${apiUrl}/recommend`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            major,
            favorite_subject: favoriteSubject,
            hobby,
            work_environment: workEnvironment,
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to fetch recommendations from FastAPI server.");
        }

        const data: Recommendations = await response.json();
        setResults(data);
        setActivePathKey("direct_path");
        setStep(4); // Move to results step
      } catch (err) {
        console.error(err);
        alert(`Could not connect to the FastAPI server at ${apiUrl}. Please check if the backend is running.`);
      } finally {
        setLoading(false);
      }
    });
  };

  const resetForm = () => {
    setStep(1);
    setMajor("");
    setFavoriteSubject("");
    setHobby("");
    setWorkEnvironment("");
    setResults(null);
  };

  const activePath = results ? results[activePathKey] : null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans antialiased selection:bg-teal-500 selection:text-white">
      {/* Premium Header */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-50 transition-all duration-300">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={resetForm}>
            <div className="bg-slate-900 text-teal-400 p-2 rounded-xl shadow-md flex items-center justify-center transition-transform hover:scale-105">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-bold text-xl text-slate-900 tracking-tight flex items-center">
                CareerPath<span className="text-teal-600">AI</span>
              </h1>
              <p className="text-xs text-slate-500 font-medium">Smart Academic Guidance</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {step < 4 ? (
              <div className="hidden md:flex space-x-8 text-sm font-semibold text-slate-400">
                <span className={`${step >= 1 ? "text-slate-900" : ""}`}>1. Major</span>
                <span className={`${step >= 2 ? "text-slate-900" : ""}`}>2. Interests</span>
                <span className={`${step >= 3 ? "text-slate-900" : ""}`}>3. Environment</span>
              </div>
            ) : (
              <button
                onClick={resetForm}
                className="flex items-center space-x-1.5 text-sm font-semibold text-teal-600 hover:text-teal-700 bg-teal-50 px-3.5 py-2 rounded-xl transition-all duration-200"
              >
                <RefreshCw className="h-4 w-4" />
                <span>Start New Search</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow max-w-6xl w-full mx-auto px-6 py-12 flex flex-col justify-center">
        {loading ? (
          /* High-Fidelity Loading State */
          <div className="flex flex-col items-center justify-center py-20">
            <div className="relative h-24 w-24">
              <div className="absolute inset-0 rounded-full border-4 border-slate-200"></div>
              <div className="absolute inset-0 rounded-full border-4 border-teal-500 border-t-transparent animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Sparkles className="h-8 w-8 text-teal-500 animate-pulse" />
              </div>
            </div>
            <h3 className="mt-8 text-lg font-bold text-slate-900 transition-all">
              Analyzing Career Trajectory...
            </h3>
            <p className="mt-2 text-sm text-slate-500 animate-pulse font-medium">
              {loadingStep}
            </p>
          </div>
        ) : step < 4 ? (
          /* Intake Wizard Interface */
          <div className="max-w-2xl mx-auto w-full">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden p-8 md:p-10 transition-all duration-300">
              {/* Step counter */}
              <div className="flex items-center justify-between mb-8">
                <span className="text-xs font-bold text-teal-600 uppercase tracking-widest bg-teal-50 px-3 py-1 rounded-full">
                  Step {step} of 3
                </span>
                <div className="flex space-x-1.5">
                  {[1, 2, 3].map((s) => (
                    <div
                      key={s}
                      className={`h-1.5 w-8 rounded-full transition-all duration-300 ${
                        s === step ? "bg-teal-500" : s < step ? "bg-slate-300" : "bg-slate-100"
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Step 1: Major Selection */}
              {step === 1 && (
                <div className="animate-fade-in">
                  <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                    Select Your Major
                  </h2>
                  <p className="text-slate-500 text-sm mt-1 mb-6">
                    Choose the primary field you are currently studying or interested in.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {majorsList.map((m) => {
                      const Icon = m.icon;
                      const isSelected = major === m.id;
                      return (
                        <button
                          key={m.id}
                          onClick={() => setMajor(m.id)}
                          className={`text-left p-5 rounded-2xl border-2 transition-all duration-300 group flex items-start space-x-4 ${
                            isSelected
                              ? "border-teal-500 bg-teal-50/50 shadow-md shadow-teal-50"
                              : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                          }`}
                        >
                          <div className={`p-3 rounded-xl transition-all ${
                            isSelected ? "bg-teal-500 text-white" : "bg-slate-100 text-slate-600 group-hover:bg-slate-200"
                          }`}>
                            <Icon className="h-5 w-5" />
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-900 text-sm">{m.title}</h4>
                            <p className="text-xs text-slate-500 mt-1 leading-relaxed">{m.desc}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Step 2: Subject & Hobby Input */}
              {step === 2 && (
                <div className="animate-fade-in">
                  <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                    Interests & Passions
                  </h2>
                  <p className="text-slate-500 text-sm mt-1 mb-6">
                    Tell us what excites you inside and outside the classroom.
                  </p>

                  <div className="space-y-6">
                    {/* Favorite Subject */}
                    <div>
                      <label htmlFor="favorite-subject" className="block text-sm font-bold text-slate-700 mb-2">
                        Favorite Subject
                      </label>
                      <input
                        id="favorite-subject"
                        type="text"
                        placeholder="e.g., Data Structures, Design, Genetics"
                        value={favoriteSubject}
                        onChange={(e) => setFavoriteSubject(e.target.value)}
                        className="w-full px-4 py-3.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition text-sm"
                      />
                      <div className="flex flex-wrap gap-2 mt-3">
                        {SUGGESTED_SUBJECTS.map((sub) => (
                          <button
                            key={sub}
                            onClick={() => setFavoriteSubject(sub)}
                            className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold px-3 py-1.5 rounded-lg transition"
                          >
                            {sub}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Hobbies */}
                    <div>
                      <label htmlFor="hobbies" className="block text-sm font-bold text-slate-700 mb-2">
                        Hobbies & Side Projects
                      </label>
                      <input
                        id="hobbies"
                        type="text"
                        placeholder="e.g., Gaming, Gardening, Writing"
                        value={hobby}
                        onChange={(e) => setHobby(e.target.value)}
                        className="w-full px-4 py-3.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition text-sm"
                      />
                      <div className="flex flex-wrap gap-2 mt-3">
                        {SUGGESTED_HOBBIES.map((h) => (
                          <button
                            key={h}
                            onClick={() => setHobby(h)}
                            className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold px-3 py-1.5 rounded-lg transition"
                          >
                            {h}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Work Environment */}
              {step === 3 && (
                <div className="animate-fade-in">
                  <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                    Ideal Work Environment
                  </h2>
                  <p className="text-slate-500 text-sm mt-1 mb-6">
                    Where do you see yourself working after graduation?
                  </p>

                  <div className="grid grid-cols-2 gap-5">
                    {/* Remote */}
                    <button
                      onClick={() => setWorkEnvironment("Remote")}
                      className={`p-6 rounded-2xl border-2 transition-all duration-300 text-center flex flex-col items-center justify-center space-y-3 ${
                        workEnvironment === "Remote"
                          ? "border-teal-500 bg-teal-50/50 shadow-md shadow-teal-50"
                          : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      <div className={`p-4 rounded-full transition-all ${
                        workEnvironment === "Remote" ? "bg-teal-500 text-white" : "bg-slate-100 text-slate-600"
                      }`}>
                        <Home className="h-6 w-6" />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm">Remote Work</h4>
                        <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">Home office, flexible setups</p>
                      </div>
                    </button>

                    {/* Office */}
                    <button
                      onClick={() => setWorkEnvironment("Office")}
                      className={`p-6 rounded-2xl border-2 transition-all duration-300 text-center flex flex-col items-center justify-center space-y-3 ${
                        workEnvironment === "Office"
                          ? "border-teal-500 bg-teal-50/50 shadow-md shadow-teal-50"
                          : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      <div className={`p-4 rounded-full transition-all ${
                        workEnvironment === "Office" ? "bg-teal-500 text-white" : "bg-slate-100 text-slate-600"
                      }`}>
                        <Building className="h-6 w-6" />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm">Office Presence</h4>
                        <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">Corporate environments, in-person collaboration</p>
                      </div>
                    </button>
                  </div>
                </div>
              )}

              {/* Wizard navigation bar */}
              <div className="border-t border-slate-100 mt-8 pt-6 flex items-center justify-between">
                <button
                  onClick={handleBack}
                  className={`flex items-center space-x-2 text-sm font-semibold text-slate-500 hover:text-slate-800 transition ${
                    step === 1 ? "opacity-0 cursor-default" : ""
                  }`}
                  disabled={step === 1}
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back</span>
                </button>

                <button
                  onClick={handleNext}
                  className={`flex items-center space-x-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm px-6 py-3 rounded-xl shadow-lg transition-transform active:scale-95 duration-200 ${
                    (step === 1 && !major) ||
                    (step === 2 && (!favoriteSubject || !hobby)) ||
                    (step === 3 && !workEnvironment)
                      ? "opacity-55 cursor-not-allowed bg-slate-400 hover:bg-slate-400 shadow-none active:scale-100"
                      : ""
                  }`}
                  disabled={
                    (step === 1 && !major) ||
                    (step === 2 && (!favoriteSubject || !hobby)) ||
                    (step === 3 && !workEnvironment)
                  }
                >
                  <span>{step === 3 ? "Find Match" : "Continue"}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Results Dashboard Interface */
          <div className="space-y-10 animate-fade-in">
            {/* Header info panel */}
            <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-slate-200 pb-6">
              <div>
                <span className="text-xs font-bold text-teal-600 bg-teal-50 px-3 py-1 rounded-full uppercase tracking-wider">
                  Career Matrix Recommendations
                </span>
                <h2 className="text-3xl font-extrabold text-slate-900 mt-2">
                  Explore Your Academic & Career Pathways
                </h2>
                <p className="text-slate-500 text-sm mt-1 leading-relaxed">
                  Based on your major in <strong className="text-slate-700">{major}</strong>, interest in <strong className="text-slate-700">{favoriteSubject}</strong>, hobby <strong className="text-slate-700">{hobby}</strong>, and preference for <strong className="text-slate-700">{workEnvironment}</strong>.
                </p>
              </div>
            </div>

            {/* Bento Grid Layout */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* 1. Direct Path Card */}
              {results && (
                <button
                  onClick={() => setActivePathKey("direct_path")}
                  className={`p-6 text-left rounded-3xl border-2 transition-all duration-300 relative group flex flex-col justify-between h-full ${
                    activePathKey === "direct_path"
                      ? "border-teal-500 bg-white shadow-xl shadow-slate-100"
                      : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-md"
                  }`}
                >
                  <div className="w-full">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full bg-slate-900 text-teal-400">
                        The Direct Path
                      </span>
                      <Briefcase className={`h-5 w-5 ${activePathKey === "direct_path" ? "text-teal-500 animate-pulse" : "text-slate-400"}`} />
                    </div>
                    <h3 className="font-extrabold text-xl text-slate-950 mt-4 leading-tight">
                      {results.direct_path.title}
                    </h3>
                    <p className="text-slate-500 text-xs mt-2 leading-relaxed">
                      {results.direct_path.description}
                    </p>
                  </div>
                  <div className="w-full mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-500">
                      Ideal Environment: {results.direct_path.ideal_environment}
                    </span>
                    <span className="text-xs font-bold text-teal-600 group-hover:translate-x-1 transition flex items-center">
                      View Roadmap <ChevronRight className="h-3 w-3 ml-0.5" />
                    </span>
                  </div>
                  {activePathKey === "direct_path" && (
                    <div className="absolute top-[-2px] left-[5%] right-[5%] h-[4px] bg-teal-500 rounded-full" />
                  )}
                </button>
              )}

              {/* 2. Pivot Path Card */}
              {results && (
                <button
                  onClick={() => setActivePathKey("pivot_path")}
                  className={`p-6 text-left rounded-3xl border-2 transition-all duration-300 relative group flex flex-col justify-between h-full ${
                    activePathKey === "pivot_path"
                      ? "border-teal-500 bg-white shadow-xl shadow-slate-100"
                      : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-md"
                  }`}
                >
                  <div className="w-full">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full bg-teal-50 text-teal-600">
                        The Pivot Path
                      </span>
                      <Compass className={`h-5 w-5 ${activePathKey === "pivot_path" ? "text-teal-500 animate-pulse" : "text-slate-400"}`} />
                    </div>
                    <h3 className="font-extrabold text-xl text-slate-950 mt-4 leading-tight">
                      {results.pivot_path.title}
                    </h3>
                    <p className="text-slate-500 text-xs mt-2 leading-relaxed">
                      {results.pivot_path.description}
                    </p>
                  </div>
                  <div className="w-full mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-500">
                      Ideal Environment: {results.pivot_path.ideal_environment}
                    </span>
                    <span className="text-xs font-bold text-teal-600 group-hover:translate-x-1 transition flex items-center">
                      View Roadmap <ChevronRight className="h-3 w-3 ml-0.5" />
                    </span>
                  </div>
                  {activePathKey === "pivot_path" && (
                    <div className="absolute top-[-2px] left-[5%] right-[5%] h-[4px] bg-teal-500 rounded-full" />
                  )}
                </button>
              )}

              {/* 3. Wildcard Card */}
              {results && (
                <button
                  onClick={() => setActivePathKey("wildcard_path")}
                  className={`p-6 text-left rounded-3xl border-2 transition-all duration-300 relative group flex flex-col justify-between h-full ${
                    activePathKey === "wildcard_path"
                      ? "border-teal-500 bg-white shadow-xl shadow-slate-100"
                      : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-md"
                  }`}
                >
                  <div className="w-full">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-600">
                        The Wildcard Path
                      </span>
                      <Layers className={`h-5 w-5 ${activePathKey === "wildcard_path" ? "text-indigo-500 animate-pulse" : "text-slate-400"}`} />
                    </div>
                    <h3 className="font-extrabold text-xl text-slate-950 mt-4 leading-tight">
                      {results.wildcard_path.title}
                    </h3>
                    <p className="text-slate-500 text-xs mt-2 leading-relaxed">
                      {results.wildcard_path.description}
                    </p>
                  </div>
                  <div className="w-full mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-500">
                      Ideal Environment: {results.wildcard_path.ideal_environment}
                    </span>
                    <span className="text-xs font-bold text-teal-600 group-hover:translate-x-1 transition flex items-center">
                      View Roadmap <ChevronRight className="h-3 w-3 ml-0.5" />
                    </span>
                  </div>
                  {activePathKey === "wildcard_path" && (
                    <div className="absolute top-[-2px] left-[5%] right-[5%] h-[4px] bg-teal-500 rounded-full" />
                  )}
                </button>
              )}
            </div>

            {/* Explanation & interactive section */}
            {activePath && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Panel: Description & Why you matched */}
                <div className="lg:col-span-1 space-y-6">
                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-md">
                    <h4 className="font-extrabold text-slate-900 text-base flex items-center space-x-2">
                      <span>Explanation Meta</span>
                    </h4>
                    <p className="text-slate-600 text-sm mt-3 leading-relaxed">
                      {activePath.match_reason}
                    </p>
                    <div className="mt-4 flex items-center space-x-2 text-xs font-semibold text-teal-700 bg-teal-50 p-3.5 rounded-xl border border-teal-100">
                      <Info className="h-4 w-4 text-teal-600 flex-shrink-0" />
                      <span>Fits {activePath.ideal_environment} working environments.</span>
                    </div>
                  </div>

                  {/* Certifications Box */}
                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-md">
                    <h4 className="font-extrabold text-slate-900 text-base flex items-center space-x-2">
                      <Award className="h-4 w-4 text-teal-600" />
                      <span>Recommended Certifications</span>
                    </h4>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      Earning these real-world credentials boosts recruitment odds by 45%.
                    </p>

                    <div className="mt-4 space-y-3">
                      {activePath.roadmap.certifications.map((c, i) => (
                        <a
                          key={i}
                          href={c.url}
                          target="_blank"
                          rel="noreferrer"
                          className="block p-3.5 rounded-xl border border-slate-100 hover:border-teal-500 bg-slate-50 hover:bg-white transition duration-200 group"
                        >
                          <div className="flex items-start justify-between">
                            <div>
                              <h5 className="font-bold text-slate-900 text-xs leading-tight group-hover:text-teal-600">
                                {c.name}
                              </h5>
                              <p className="text-[10px] text-slate-500 mt-1">Provider: {c.provider}</p>
                            </div>
                            <ExternalLink className="h-3.5 w-3.5 text-slate-400 group-hover:text-teal-500 transition" />
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Panel: Academic Timeline (4 semesters) */}
                <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-slate-200 shadow-md">
                  <div className="flex justify-between items-center mb-8 border-b border-slate-100 pb-4">
                    <div>
                      <h4 className="font-extrabold text-slate-900 text-lg flex items-center space-x-2">
                        <BookOpen className="h-5 w-5 text-teal-600" />
                        <span>Interactive Academic Curriculum Roadmap</span>
                      </h4>
                      <p className="text-slate-500 text-xs mt-1 leading-relaxed">
                        Recommended custom syllabus track showing course alignment over 4 semesters.
                      </p>
                    </div>
                  </div>

                  {/* Vertical Timeline Component */}
                  <div className="relative pl-6 sm:pl-8 border-l border-slate-200 ml-4 space-y-8 py-2">
                    {activePath.roadmap.semesters.map((s, semIdx) => (
                      <div key={semIdx} className="relative group/timeline">
                        {/* Timeline Node Bullet */}
                        <div className="absolute left-[-35px] sm:left-[-41px] top-1.5 h-6.5 w-6.5 rounded-full border-4 border-white bg-teal-500 shadow-md flex items-center justify-center transition-transform group-hover/timeline:scale-115">
                          <CheckCircle2 className="h-3 w-3 text-white" />
                        </div>

                        <div>
                          <span className="text-[10px] font-extrabold tracking-widest text-teal-600 uppercase">
                            {s.semester}
                          </span>
                          <h4 className="text-slate-900 font-bold text-base mt-0.5"> Schedular Core Courses</h4>
                          
                          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            {s.courses.map((course, courseIdx) => {
                              const isHovered = hoveredCourse === course;
                              return (
                                <div
                                  key={courseIdx}
                                  onMouseEnter={() => setHoveredCourse(course)}
                                  onMouseLeave={() => setHoveredCourse(null)}
                                  className={`p-3.5 rounded-xl border transition-all duration-200 cursor-help ${
                                    isHovered
                                      ? "border-teal-500 bg-teal-50/20 shadow-sm shadow-teal-50 scale-[1.01]"
                                      : "border-slate-100 bg-slate-50/50"
                                  }`}
                                >
                                  <span className="text-[11px] font-semibold text-slate-500 block">
                                    Course {courseIdx + 1}
                                  </span>
                                  <h5 className="font-bold text-slate-800 text-xs mt-1 leading-relaxed">
                                    {course}
                                  </h5>
                                  {isHovered && (
                                    <p className="text-[10px] text-teal-600 mt-2 font-medium animate-fade-in flex items-center">
                                      <span>Clicking path triggers curriculum catalog verification.</span>
                                    </p>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Premium Footer */}
      <footer className="border-t border-slate-200 bg-white py-8 text-center text-xs text-slate-400 font-medium mt-auto">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between space-y-4 sm:space-y-0">
          <p>© 2026 CareerPathAI. Academic Planning MVP.</p>
          <div className="flex space-x-6">
            <span className="hover:text-slate-600 cursor-pointer">University Partner Program</span>
            <span className="hover:text-slate-600 cursor-pointer">Security & Privacy policy</span>
            <span className="hover:text-slate-600 cursor-pointer">Contact Support</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
