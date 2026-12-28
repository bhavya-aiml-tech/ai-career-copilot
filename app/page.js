"use client";

import ResumeAnalyzer from "./components/ResumeAnalyzer";
import { useState } from "react";

const modules = [
  { id: "resume", icon: "📄", title: "Resume Analyzer", desc: "Analyze your resume with AI." },
  { id: "jobs", icon: "💼", title: "Job Matching", desc: "Compare your profile with job descriptions." },
  { id: "skills", icon: "🧠", title: "Skill Gap Analysis", desc: "Discover skills to improve." },
  { id: "chat", icon: "🤖", title: "AI Career Assistant", desc: "Get personalized career guidance." },
  { id: "interview", icon: "🎯", title: "Mock Interview", desc: "Practice interview questions." },
  { id: "roadmap", icon: "🗺️", title: "Career Roadmap", desc: "Plan your career development." },
];

export default function Home() {
  const [active, setActive] = useState("dashboard");

  return (
    <main style={{
      minHeight: "100vh", background: "#f4f6fb",
      color: "#172033", fontFamily: "Arial, sans-serif"
    }}>
      <header style={{
        background: "#111827", color: "white",
        padding: "22px 5%", display: "flex",
        justifyContent: "space-between", alignItems: "center"
      }}>
        <div>
          <h1 style={{ margin: 0 }}>✦ AI Career Copilot</h1>
          <small style={{ color: "#aebbd0" }}>
            Your intelligent career development platform
          </small>
        </div>
        <span style={{ background: "#263449", padding: 10, borderRadius: 20 }}>
          AI Workspace
        </span>
      </header>

      <div style={{
        display: "grid", gridTemplateColumns: "220px 1fr",
        minHeight: "calc(100vh - 90px)"
      }}>
        <aside style={{
          background: "#1b2638", color: "white", padding: 20
        }}>
          <p style={{ color: "#9caec4" }}>WORKSPACE</p>
          {[
            ["dashboard", "🏠 Dashboard"],
            ["resume", "📄 Resume Analyzer"],
            ["jobs", "💼 Job Matching"],
            ["skills", "🧠 Skill Analysis"],
            ["chat", "🤖 AI Assistant"],
            ["interview", "🎯 Mock Interview"],
            ["roadmap", "🗺️ Career Roadmap"]
          ].map(([id, label]) => (
            <button key={id} onClick={() => setActive(id)}
              style={{
                display: "block", width: "100%", textAlign: "left",
                padding: 12, marginBottom: 8, border: 0,
                borderRadius: 8, cursor: "pointer",
                background: active === id ? "#365b91" : "transparent",
                color: "white", fontSize: 14
              }}>
              {label}
            </button>
          ))}
        </aside>

        <section style={{ padding: "35px 4%" }}>
          <h2 style={{ fontSize: 28 }}>
            {active === "dashboard"
              ? "Welcome to your Career Dashboard"
              : modules.find(m => m.id === active)?.title}
          </h2>

          <p style={{ color: "#64748b" }}>
            Manage your career development from one place.
          </p>

          {active === "resume" ? (
            <ResumeAnalyzer />
          ) : active === "dashboard" ? (
            <>
              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
                gap: 18, marginTop: 30
              }}>
                {modules.map(item => (
                  <button key={item.id}
                    onClick={() => {
  if (item.href) {
    window.location.href = item.href;
  } else {
    setActive(item.id);
  }
}}
                    style={{
                      background: "white", border: "1px solid #e2e8f0",
                      borderRadius: 14, padding: 24, textAlign: "left",
                      cursor: "pointer", color: "#172033"
                    }}>
                    <div style={{ fontSize: 32 }}>{item.icon}</div>
                    <h3>{item.title}</h3>
                    <p style={{ color: "#64748b", lineHeight: 1.5 }}>
                      {item.desc}
                    </p>
                    <strong style={{ color: "#2563eb" }}>
                      Open module →
                    </strong>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div style={{
              background: "white", padding: 30, borderRadius: 14,
              marginTop: 25, border: "1px solid #e2e8f0"
            }}>
              <h3>{modules.find(m => m.id === active)?.icon}{" "}
                {modules.find(m => m.id === active)?.title}
              </h3>
              <p style={{ color: "#64748b" }}>
                {modules.find(m => m.id === active)?.desc}
              </p>
              <p>
                This module is ready for its feature implementation.
              </p>
              <button
  onClick={() => {
    const featureRoutes = {
      chat: "/tools/chatbot",
      interview: "/tools/interview",
      roadmap: "/tools/roadmap",
      jobs: "/tools/job-finder",
      skills: "/tools/skill-analysis",
    };

    const route = featureRoutes[active];

    if (route) {
      window.location.href = route;
    } else {
      alert("This feature is not connected yet.");
    }
  }}
  style={{
    padding: "11px 18px",
    background: "#2563eb",
    color: "white",
    border: 0,
    borderRadius: 8,
    cursor: "pointer",
    fontSize: 14,
    fontWeight: 600
  }}
>
  {active === "chat" && "Open AI Career Chatbot"}
  {active === "interview" && "Open Mock Interview"}
  {active === "roadmap" && "Open Career Roadmap"}
  {active === "jobs" && "Open Job Finder"}
  {active === "skills" && "Open Skill Gap Analysis"}
</button>
    
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
