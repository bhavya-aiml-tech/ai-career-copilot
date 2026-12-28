
"use client";
import { useCareer } from "../context/CareerContext";
import { useState } from "react";

const tools = {
  "cover-letter": {
    title: "Cover Letter Generator",
    icon: "✉️",
    desc: "Generate a professional cover letter tailored to your resume and target job.",
    needsResume: true,
    needsJob: true,
    button: "Generate Cover Letter",
    resultTitle: "Your Professional Cover Letter"
  },
  interview: {
    title: "Interview Preparation",
    icon: "🎯",
    desc: "Prepare for interviews with relevant questions and AI-powered answer guidance.",
    needsResume: true,
    needsJob: true,
    button: "Generate Interview Questions",
    resultTitle: "Your Interview Preparation"
  },
  "job-finder": {
    title: "Job Finder",
    icon: "💼",
    desc: "Discover suitable job roles, skills and job-search keywords based on your resume.",
    needsResume: true,
    needsJob: false,
    button: "Find Matching Jobs",
    resultTitle: "Your Job Recommendations"
  },
  roadmap: {
    title: "Career Roadmap",
    icon: "🗺️",
    desc: "Create a structured career development and learning roadmap.",
    needsResume: true,
    needsJob: true,
    button: "Generate Career Roadmap",
    resultTitle: "Your Career Roadmap"
  },
  chatbot: {
    title: "AI Career Chatbot",
    icon: "🤖",
    desc: "Get intelligent guidance for your career, skills and job preparation.",
    needsResume: false,
    needsJob: false,
    button: "Ask AI Assistant",
    resultTitle: "AI Career Assistant Response"
  },
  "skill-analysis": {
  title: "Skill Gap Analysis",
  icon:"🧠",
  button: "Analyze Skill Gap",
  needsResume: true,
  needsJob: true
},
};

const sidebarItems = [
  ["dashboard", "🏠", "Dashboard", "/"],
  ["resume", "📄", "Resume Analyzer", "/"],
  ["jobs", "💼", "Job Matching", "/"],
  ["skills", "🧠", "Skill Analysis", "/"],
  ["cover-letter", "✉️", "Cover Letter", "/tools/cover-letter"],
  ["interview", "🎯", "Mock Interview", "/tools/interview"],
  ["job-finder", "🔎", "Job Finder", "/tools/job-finder"],
  ["roadmap", "🗺️", "Career Roadmap", "/tools/roadmap"],
  ["chatbot", "🤖", "AI Assistant", "/tools/chatbot"]
];


export default function AITool({ tool }) {
  const info = tools[tool];

  const { careerProfile } = useCareer();

  const resume =
    careerProfile.createdResume ||
    careerProfile.originalResume;

  const jobDescription =
    careerProfile.jobDescription;

  const [message, setMessage] = useState("");
  const [tone, setTone] = useState("Professional");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);


  if (!info) return <div>Feature not found.</div>;

  async function generate(event) {
    if (event) event.preventDefault();

    setLoading(true);
    setError("");
    setResult("");
    setCopied(false);

    try {
      const response = await fetch("/api/tools", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tool,
          resume,
          jobDescription,
          message,
          tone
        })
      });

      const responseText = await response.text();

let data;

try {
  data = JSON.parse(responseText);
} catch (error) {
  console.error("Invalid API Response:", responseText);
  throw new Error(
    `Server returned invalid response. Status: ${response.status}`
  );
}

if (!response.ok || data.success !== true) {
  throw new Error(data.error || "AI generation failed.");
}

setResult(data.result);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function copyResult() {
    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Could not copy the result.");
    }
  }

  function downloadResult() {
    const blob = new Blob([result], {
      type: "text/plain;charset=utf-8"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${tool}-result.txt`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const cardStyle = {
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: 14,
    padding: 24,
    color: "#172033"
  };

  const textareaStyle = {
    width: "100%",
    padding: 16,
    border: "1px solid #dbe2ec",
    borderRadius: 10,
    background: "#f8fafc",
    color: "#172033",
    fontSize: 14,
    lineHeight: 1.7,
    outline: "none",
    resize: "vertical"
  };

  const labelStyle = {
    display: "block",
    fontWeight: 700,
    marginBottom: 12,
    color: "#172033",
    fontSize: 15
  };

  const buttonStyle = {
    background: "#2563eb",
    color: "white",
    padding: "13px 23px",
    border: 0,
    borderRadius: 8,
    cursor: loading ? "not-allowed" : "pointer",
    fontWeight: 700,
    fontSize: 14,
    opacity: loading ? 0.65 : 1
  };

  return (
    <main style={{
      minHeight: "100vh",
      background: "#f4f6fb",
      color: "#172033",
      fontFamily: "Arial, sans-serif",
      padding: 0,
      textAlign: "left"
    }}>

      {/* SAME DASHBOARD HEADER */}
      <header style={{
        background: "#111827",
        color: "white",
        padding: "22px 5%",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 15,
        flexWrap: "wrap"
      }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 25 }}>
            ✦ AI Career Copilot
          </h1>
          <small style={{ color: "#aebbd0" }}>
            Your intelligent career development platform
          </small>
        </div>

        <span style={{
          background: "#263449",
          padding: 10,
          borderRadius: 20,
          fontSize: 13
        }}>
          AI Workspace
        </span>
      </header>

      <div style={{
        display: "grid",
        gridTemplateColumns: "220px minmax(0, 1fr)",
        minHeight: "calc(100vh - 90px)"
      }}>

        {/* SAME DASHBOARD SIDEBAR */}
        <aside style={{
          background: "#1b2638",
          color: "white",
          padding: 20
        }}>
          <p style={{
            color: "#9caec4",
            fontSize: 12,
            letterSpacing: 1,
            marginBottom: 20
          }}>
            WORKSPACE
          </p>

          {sidebarItems.map(([id, icon, label, href]) => (
            <a
              key={id}
              href={href}
              style={{
                display: "block",
                width: "100%",
                textAlign: "left",
                padding: 12,
                marginBottom: 8,
                borderRadius: 8,
                textDecoration: "none",
                background:
                  id === tool ? "#365b91" : "transparent",
                color: "white",
                fontSize: 14
              }}
            >
              {icon} {label}
            </a>
          ))}
        </aside>

        {/* MAIN CONTENT */}
        <section style={{
          padding: "35px 4%",
          minWidth: 0
        }}>

          {/* PAGE HEADING */}
          <div style={{ marginBottom: 30 }}>
            <p style={{
              color: "#2563eb",
              fontSize: 13,
              fontWeight: 700,
              marginBottom: 10
            }}>
              WORKSPACE / AI TOOLS / {info.title.toUpperCase()}
            </p>

            <h2 style={{
              fontSize: 28,
              fontWeight: 700,
              margin: "0 0 10px"
            }}>
              {info.icon} {info.title}
            </h2>

            <p style={{
              color: "#64748b",
              lineHeight: 1.6,
              margin: 0
            }}>
              {info.desc}
            </p>
          </div>

          {/* FEATURE INTRO CARD */}
          <div style={{
            ...cardStyle,
            display: "flex",
            alignItems: "center",
            gap: 20,
            marginBottom: 25,
            background: "linear-gradient(110deg,#ffffff,#edf4ff)"
          }}>
            <div style={{
              width: 65,
              height: 65,
              minWidth: 65,
              borderRadius: 14,
              background: "#dbeafe",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 32
            }}>
              {info.icon}
            </div>

            <div>
              <h3 style={{ margin: "0 0 7px", fontSize: 18 }}>
                AI-Powered Career Assistant
              </h3>
              <p style={{
                margin: 0,
                color: "#64748b",
                fontSize: 14,
                lineHeight: 1.6
              }}>
                Provide your information and let AI create useful,
                personalized career insights.
              </p>
            </div>
          </div>

          {/* INPUT FORM */}
          <form onSubmit={generate}>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))",
              gap: 18
            }}>

              {info.needsResume && (
                <div style={cardStyle}>
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    marginBottom: 20
                  }}>
                    <span style={{ fontSize: 30 }}>📄</span>
                    <div>
                      <h3 style={{ margin: 0, fontSize: 17 }}>
                        Your Resume
                      </h3>
                      <small style={{ color: "#64748b" }}>
                        Your professional background
                      </small>
                    </div>
                  </div>

                  <label style={labelStyle}>
                    Paste your resume
                  </label>

                  <textarea
                    required
                    rows={12}
                    value={resume}
                    onChange={e => setResume(e.target.value)}
                    placeholder="Paste your complete resume here..."
                    style={textareaStyle}
                  />

                  <p style={{
                    color: "#94a3b8",
                    fontSize: 12,
                    textAlign: "right"
                  }}>
                    {resume.length} characters
                  </p>
                </div>
              )}

              {info.needsJob && (
                <div style={cardStyle}>
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    marginBottom: 20
                  }}>
                    <span style={{ fontSize: 30 }}>💼</span>
                    <div>
                      <h3 style={{ margin: 0, fontSize: 17 }}>
                        Target Job Description
                      </h3>
                      <small style={{ color: "#64748b" }}>
                        The role you are applying for
                      </small>
                    </div>
                  </div>

                  <label style={labelStyle}>
                    Paste job description
                  </label>

                  <textarea
                    required
                    rows={12}
                    value={jobDescription}
                    onChange={e => setJobDescription(e.target.value)}
                    placeholder="Paste the complete job description here..."
                    style={textareaStyle}
                  />

                  <p style={{
                    color: "#94a3b8",
                    fontSize: 12,
                    textAlign: "right"
                  }}>
                    {jobDescription.length} characters
                  </p>
                </div>
              )}

              {tool === "cover-letter" && (
                <div style={{
                  ...cardStyle,
                  gridColumn: "1 / -1"
                }}>
                  <h3 style={{ marginTop: 0 }}>
                    ✍️ Writing Style
                  </h3>

                  <p style={{
                    color: "#64748b",
                    fontSize: 14
                  }}>
                    Choose how your cover letter should sound.
                  </p>

                  <div style={{
                    display: "flex",
                    gap: 10,
                    flexWrap: "wrap"
                  }}>
                    {["Professional", "Formal", "Modern", "Confident"].map(style => (
                      <button
                        key={style}
                        type="button"
                        onClick={() => setTone(style)}
                        style={{
                          padding: "11px 19px",
                          borderRadius: 8,
                          border: tone === style
                            ? "1px solid #2563eb"
                            : "1px solid #e2e8f0",
                          background: tone === style ? "#eff6ff" : "white",
                          color: tone === style ? "#2563eb" : "#475569",
                          cursor: "pointer",
                          fontWeight: 600
                        }}
                      >
                        {tone === style ? "✓ " : ""}
                        {style}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {tool === "job-finder" && (
                <div style={{
                  ...cardStyle,
                  gridColumn: "1 / -1"
                }}>
                  <label style={labelStyle}>
                    Preferred role or industry (optional)
                  </label>
                  <input
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    placeholder="Example: Software Developer"
                    style={textareaStyle}
                  />
                </div>
              )}

              {tool === "chatbot" && (
                <div style={{
                  ...cardStyle,
                  gridColumn: "1 / -1"
                }}>
                  <label style={labelStyle}>
                    💬 Ask your career question
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    placeholder="Ask your career-related question..."
                    style={textareaStyle}
                  />
                </div>
              )}
            </div>

            {/* GENERATE ACTION */}
            <div style={{
              ...cardStyle,
              marginTop: 22,
              textAlign: "center",
              background: "#ffffff"
            }}>
              <div style={{ fontSize: 30, marginBottom: 10 }}>
                ✨
              </div>

              <h3 style={{ margin: "0 0 8px" }}>
                Ready to get started?
              </h3>

              <p style={{
                color: "#64748b",
                fontSize: 14,
                marginBottom: 20
              }}>
                Generate your personalized AI result using your information.
              </p>

              <button
                type="submit"
                disabled={loading}
                style={buttonStyle}
              >
                {loading ? "⏳ AI is working..." : `✦ ${info.button}`}
              </button>

              {error && (
                <p style={{
                  color: "#dc2626",
                  background: "#fef2f2",
                  padding: 12,
                  borderRadius: 8,
                  marginTop: 18
                }}>
                  {error}
                </p>
              )}
            </div>
          </form>

          {/* AI RESULT */}
          {result && (
            <section style={{
              ...cardStyle,
              marginTop: 30
            }}>
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 15,
                flexWrap: "wrap",
                borderBottom: "1px solid #e2e8f0",
                paddingBottom: 20,
                marginBottom: 22
              }}>
                <div>
                  <h2 style={{ margin: "0 0 7px", fontSize: 22 }}>
                    ✨ {info.resultTitle}
                  </h2>
                  <p style={{
                    color: "#64748b",
                    margin: 0,
                    fontSize: 13
                  }}>
                    Review and edit your generated result below.
                  </p>
                </div>

                <span style={{
                  background: "#dcfce7",
                  color: "#15803d",
                  padding: "8px 13px",
                  borderRadius: 20,
                  fontSize: 12,
                  fontWeight: 700
                }}>
                  ✓ Generated
                </span>
              </div>

              <div className="cover-letter-document">
                {tool === "cover-letter" && (
                  <div className="document-header">
                    <h2>PROFESSIONAL COVER LETTER</h2>
                    <p>AI Career Copilot</p>
                  </div>
                )}

                <textarea
                  aria-label="Edit AI generated result"
                  value={result}
                  onChange={e => setResult(e.target.value)}
                  style={{
                    width: "100%",
                    minHeight: 500,
                    border: "none",
                    outline: "none",
                    resize: "vertical",
                    fontFamily: "Georgia, serif",
                    fontSize: 15,
                    lineHeight: 1.9,
                    color: "#222",
                    background: "transparent"
                  }}
                />
              </div>

              <div style={{
                display: "flex",
                gap: 10,
                flexWrap: "wrap",
                marginTop: 22
              }}>
                <button onClick={copyResult} type="button" style={buttonStyle}>
                  {copied ? "✓ Copied" : "Copy Result"}
                </button>

                <button onClick={downloadResult} type="button" style={{
                  ...buttonStyle,
                  background: "#1b2638"
                }}>
                  ↓ Download TXT
                </button>

                <button onClick={() => window.print()} type="button" style={{
                  ...buttonStyle,
                  background: "#475569"
                }}>
                  Print / Save PDF
                </button>

                <button
                  onClick={() => generate()}
                  type="button"
                  disabled={loading}
                  style={{
                    ...buttonStyle,
                    background: "#0f766e"
                  }}
                >
                  ↻ Regenerate
                </button>
              </div>
            </section>
          )}

          <p style={{
            textAlign: "center",
            color: "#94a3b8",
            fontSize: 12,
            marginTop: 35
          }}>
            AI Career Copilot · Your intelligent career development platform
          </p>

        </section>
      </div>
    </main>
  );
}
