
"use client";

import { useState } from "react";
import { useCareer } from "../context/CareerContext";
import ResumeCreator from "./ResumeCreator";
 import ResumeUpload from "./ResumeUpload";

export default function ResumeAnalyzer() {
    const { saveCareerProfile, careerProfile  } = useCareer();
  const [resume, setResume] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  
async function analyzeResume() {
  setError("");
  setResult(null);

  const resumeToAnalyze = resume || "";

  if (!resumeToAnalyze.trim() || !jobDescription.trim()) {
    setError(
      "Please upload or enter your resume and provide a job description."
    );
    return;
  }

  setLoading(true);

  try {
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        resume: resumeToAnalyze,
        jobDescription,
      }),
    });

    const contentType =
      response.headers.get("content-type") || "";

    const text = await response.text();

    if (!contentType.includes("application/json")) {
      throw new Error(
        `Unexpected API response. Status: ${response.status}.`
      );
    }

    let data;

    try {
      data = JSON.parse(text);
    } catch {
      throw new Error("API returned invalid JSON.");
    }

    if (!response.ok || data.success !== true) {
      console.error("API STATUS:", response.status);
      console.error("API RESPONSE:", data);

      throw new Error(
        data.error || "Resume analysis failed."
      );
    }

    setResult(data);

    saveCareerProfile({
      originalResume: resumeToAnalyze,
      jobDescription,
      analysis: data,
    });

  } catch (err) {
    console.error("Resume Analyzer Error:", err);

    setError(
      err instanceof Error
        ? err.message
        : "Unable to connect to AI service."
    );

  } finally {
    setLoading(false);
  }
}

const score = Math.max(
  0,
  Math.min(100, Number(result?.ats_score) || 0)
);


  return (
    <div style={styles.container}>
<ResumeUpload />
      {/* HEADER */}
      <div style={styles.hero}>
        <div>
          <div style={styles.eyebrow}>
            ✦ AI POWERED CAREER TOOL
          </div>
          <h1 style={styles.heading}>
            Resume Analyzer
          </h1>
          <p style={styles.subtitle}>
            Discover how well your resume matches your target job.
            Get AI-powered insights and actionable improvements.
          </p>
        </div>

        <div style={styles.heroIcon}>📄</div>
      </div>

      {/* INPUT SECTION */}
      <div style={styles.inputGrid}>

        <div style={styles.inputCard}>
          <div style={styles.cardHeading}>
            <span style={styles.iconBox}>📋</span>
            <div>
              <h3 style={styles.cardTitle}>Your Resume</h3>
              <p style={styles.cardDescription}>
                Paste your existing resume content.
              </p>
            </div>
          </div>

          <textarea
            value={resume}
            onChange={(e) => setResume(e.target.value)}
            placeholder="Paste your resume here...

Include your:
• Education
• Work experience
• Technical skills
• Projects
• Certifications"
            rows={14}
            style={styles.textarea}
          />

          <div style={styles.inputFooter}>
            <span>{resume.length} characters</span>
            <span>Resume Content</span>
          </div>
        </div>

        <div style={styles.inputCard}>
          <div style={styles.cardHeading}>
            <span style={styles.iconBox}>💼</span>
            <div>
              <h3 style={styles.cardTitle}>Target Job Description</h3>
              <p style={styles.cardDescription}>
                Paste the job description you want to apply for.
              </p>
            </div>
          </div>

          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the target job description here...

Include:
• Job responsibilities
• Required skills
• Qualifications
• Experience requirements"
            rows={14}
            style={styles.textarea}
          />

          <div style={styles.inputFooter}>
            <span>{jobDescription.length} characters</span>
            <span>Job Requirements</span>
          </div>
        </div>
      </div>

      {/* ANALYZE BUTTON */}
      <div style={styles.actionArea}>
        <button
          onClick={analyzeResume}
          disabled={loading}
          style={{
            ...styles.button,
            opacity: loading ? 0.7 : 1,
            cursor: loading ? "wait" : "pointer",
          }}
        >
          {loading ? "⏳ Analyzing Your Resume..." : "✦ Analyze My Resume"}
        </button>

        <p style={styles.actionHint}>
          AI-powered resume analysis based on your target job description.
        </p>
      </div>

      {/* ERROR */}
      {error && (
        <div style={styles.error}>
          ⚠️ {error}
        </div>
      )}

      {/* LOADING */}
      {loading && (
        <div style={styles.loadingCard}>
          <div style={styles.loader}></div>
          <h3>Analyzing your resume</h3>
          <p>
            AI is evaluating your skills, experience and job requirements.
          </p>
        </div>
      )}

      {/* RESULTS */}
      {result && (
        <div style={styles.results}>

          <div style={styles.resultsHeader}>
            <div>
              <div style={styles.eyebrow}>✦ ANALYSIS COMPLETE</div>
              <h2 style={styles.resultsTitle}>
                Your Resume Insights
              </h2>
              <p style={styles.cardDescription}>
                Here's how your resume aligns with the target job.
              </p>
            </div>
            <span style={styles.completed}>✓ Completed</span>
          </div>
            <ResumeCreator
  resume={resume}
  jobDescription={jobDescription}
  analysis={result}
/>
          {/* SCORE */}
          <div style={styles.scoreCard}>
            <div>
              <span style={styles.sectionLabel}>OVERALL JOB MATCH</span>
              <h2 style={styles.scoreHeading}>
                Resume Match Score
              </h2>
              <p style={styles.scoreDescription}>
                Estimated job match score based on the provided resume
                and job description. This is not an employer ATS score.
              </p>
            </div>

            <div
              style={{
                ...styles.scoreCircle,
                background: `conic-gradient(#2563eb ${score * 3.6}deg, #e2e8f0 0deg)`,
              }}
            >
              <div style={styles.scoreInner}>
                <strong>{score}</strong>
                <span>/100</span>
              </div>
            </div>
          </div>

          {/* MATCH SUMMARY */}
          <ResultCard
            icon="📊"
            title="Match Summary"
            accent="#2563eb"
          >
            <p style={styles.summaryText}>
              {result.match_summary || "No summary available."}
            </p>
          </ResultCard>

          {/* SKILL ANALYSIS GRID */}
          <div style={styles.resultGrid}>

            <ResultCard
              icon="💪"
              title="Strengths"
              accent="#16a34a"
            >
              <List items={result.strengths} />
            </ResultCard>

            <ResultCard
              icon="✅"
              title="Matched Skills"
              accent="#16a34a"
            >
              <List items={result.matched_skills} />
            </ResultCard>

            <ResultCard
              icon="🔍"
              title="Missing Keywords"
              accent="#d97706"
            >
              <List items={result.missing_keywords} />
            </ResultCard>

            <ResultCard
              icon="🚀"
              title="Suggested Improvements"
              accent="#2563eb"
            >
              <List items={result.improvements} />
            </ResultCard>

          </div>

          {/* SKILL GAPS */}
          <ResultCard
            icon="🎯"
            title="Skill Gap Analysis"
            accent="#7c3aed"
          >
            {(Array.isArray(result.skill_gaps) && result.skill_gaps.length > 0) ? (
              <div style={styles.gapList}>
                {result.skill_gaps.map((item, i) => (
                  <div key={i} style={styles.gapItem}>
                    <div style={styles.gapTop}>
                      <strong>{item.skill}</strong>
                      <span style={styles.importance}>
                        {item.importance}
                      </span>
                    </div>
                    <p style={styles.itemText}>
                      {item.recommendation}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p style={styles.emptyText}>No skill gaps returned.</p>
            )}
          </ResultCard>

          {/* IMPROVED SUMMARY */}
          <ResultCard
            icon="✍️"
            title="Improved Resume Summary"
            accent="#2563eb"
          >
            <div style={styles.improvedSummary}>
              {result.improved_summary || "No improved summary available."}
            </div>
          </ResultCard>

          {/* INTERVIEW QUESTIONS */}
          <ResultCard
            icon="🎤"
            title="Suggested Interview Questions"
            accent="#7c3aed"
          >
            <List items={result.interview_questions} numbered />
          </ResultCard>

          {/* LEARNING ROADMAP */}
          <ResultCard
            icon="🗺️"
            title="Learning Roadmap"
            accent="#0891b2"
          >
            <List items={result.learning_roadmap} numbered />
          </ResultCard>

          <button
            onClick={() => {
              setResult(null);
              setError("");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            style={styles.newAnalysisButton}
          >
            ↻ Start New Analysis
          </button>

        </div>
      )}
    </div>
  );
}

function ResultCard({ icon, title, accent, children }) {
  return (
    <div style={styles.resultCard}>
      <div style={styles.resultCardHeader}>
        <span
          style={{
            ...styles.resultIcon,
            background: `${accent}15`,
          }}
        >
          {icon}
        </span>
        <h3 style={styles.resultCardTitle}>{title}</h3>
      </div>
      <div>{children}</div>
    </div>
  );
}

function List({ items, numbered = false }) {
  const safeItems = Array.isArray(items) ? items : [];

  if (!safeItems.length) {
    return <p style={styles.emptyText}>No information available.</p>;
  }

  const Tag = numbered ? "ol" : "ul";

  return (
    <Tag style={numbered ? styles.numberedList : styles.list}>
      {safeItems.map((item, i) => (
        <li key={i} style={styles.listItem}>
          {typeof item === "string"
            ? item
            : item && typeof item === "object"
              ? JSON.stringify(item)
              : String(item)}
        </li>
      ))}
    </Tag>
  );
}

const styles = {
  container: {
    width: "100%",
    maxWidth: 1150,
    margin: "0 auto",
    paddingBottom: 40,
    color: "#172033",
    fontFamily: "Arial, sans-serif",
  },

  hero: {
    background: "linear-gradient(120deg, #111827, #263e61)",
    color: "white",
    padding: "32px",
    borderRadius: 16,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 20,
    marginBottom: 25,
  },

  eyebrow: {
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: 1.5,
    color: "#60a5fa",
    marginBottom: 12,
  },

  heading: {
    fontSize: 30,
    margin: "0 0 10px",
    fontWeight: 700,
  },

  subtitle: {
    color: "#cbd5e1",
    lineHeight: 1.7,
    fontSize: 14,
    maxWidth: 650,
    margin: 0,
  },

  heroIcon: {
    fontSize: 48,
    background: "#ffffff18",
    borderRadius: 16,
    padding: 18,
  },

  inputGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: 20,
  },

  inputCard: {
    background: "white",
    border: "1px solid #e2e8f0",
    borderRadius: 14,
    padding: 22,
    minWidth: 0,
  },

  cardHeading: {
    display: "flex",
    alignItems: "center",
    gap: 13,
    marginBottom: 18,
  },

  iconBox: {
    background: "#eff6ff",
    padding: 12,
    borderRadius: 10,
    fontSize: 22,
  },

  cardTitle: {
    margin: 0,
    fontSize: 17,
    fontWeight: 700,
  },

  cardDescription: {
    color: "#64748b",
    fontSize: 13,
    margin: "6px 0 0",
    lineHeight: 1.5,
  },

  textarea: {
    width: "100%",
    boxSizing: "border-box",
    padding: 15,
    border: "1px solid #dbe2ea",
    borderRadius: 10,
    fontSize: 14,
    lineHeight: 1.7,
    fontFamily: "Arial, sans-serif",
    resize: "vertical",
    outlineColor: "#2563eb",
    background: "#fbfcfe",
    color: "#172033",
  },

  inputFooter: {
    display: "flex",
    justifyContent: "space-between",
    color: "#94a3b8",
    fontSize: 11,
    marginTop: 10,
  },

  actionArea: {
    textAlign: "center",
    margin: "25px 0 35px",
  },

  button: {
    padding: "15px 34px",
    background: "#2563eb",
    color: "white",
    border: 0,
    borderRadius: 9,
    fontSize: 15,
    fontWeight: 700,
    boxShadow: "0 5px 15px #2563eb30",
  },

  actionHint: {
    fontSize: 12,
    color: "#94a3b8",
    marginTop: 12,
  },

  error: {
    padding: 16,
    background: "#fef2f2",
    border: "1px solid #fecaca",
    color: "#b91c1c",
    borderRadius: 10,
    marginBottom: 20,
  },

  loadingCard: {
    background: "white",
    border: "1px solid #e2e8f0",
    borderRadius: 14,
    padding: 35,
    textAlign: "center",
    marginBottom: 25,
  },

  loader: {
    width: 35,
    height: 35,
    border: "4px solid #dbeafe",
    borderTop: "4px solid #2563eb",
    borderRadius: "50%",
    margin: "0 auto 18px",
    animation: "spin 1s linear infinite",
  },

  results: {
    marginTop: 20,
  },

  resultsHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 15,
    marginBottom: 22,
  },

  resultsTitle: {
    fontSize: 25,
    margin: 0,
  },

  completed: {
    background: "#dcfce7",
    color: "#15803d",
    padding: "9px 14px",
    borderRadius: 20,
    fontSize: 12,
    fontWeight: 700,
  },

  scoreCard: {
    background: "white",
    border: "1px solid #e2e8f0",
    borderRadius: 14,
    padding: 25,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 25,
    marginBottom: 20,
  },

  sectionLabel: {
    fontSize: 11,
    letterSpacing: 1.2,
    fontWeight: 700,
    color: "#2563eb",
  },

  scoreHeading: {
    fontSize: 22,
    margin: "10px 0",
  },

  scoreDescription: {
    fontSize: 13,
    lineHeight: 1.7,
    color: "#64748b",
    maxWidth: 600,
  },

  scoreCircle: {
    width: 145,
    height: 145,
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  scoreInner: {
    width: 117,
    height: 117,
    background: "white",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "column",
  },

  resultGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: 18,
    marginBottom: 20,
  },

  resultCard: {
    background: "white",
    border: "1px solid #e2e8f0",
    borderRadius: 13,
    padding: 22,
    marginBottom: 18,
    minWidth: 0,
  },

  resultCardHeader: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    marginBottom: 18,
  },

  resultIcon: {
    width: 39,
    height: 39,
    borderRadius: 10,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 19,
    flexShrink: 0,
  },

  resultCardTitle: {
    fontSize: 16,
    margin: 0,
    fontWeight: 700,
  },

  summaryText: {
    color: "#475569",
    fontSize: 14,
    lineHeight: 1.8,
    margin: 0,
  },

  list: {
    paddingLeft: 20,
    margin: 0,
  },

  numberedList: {
    paddingLeft: 23,
    margin: 0,
  },

  listItem: {
    color: "#475569",
    fontSize: 13,
    lineHeight: 1.8,
    paddingLeft: 4,
    marginBottom: 9,
  },

  emptyText: {
    color: "#94a3b8",
    fontSize: 13,
  },

  gapList: {
    display: "grid",
    gap: 12,
  },

  gapItem: {
    padding: 15,
    borderRadius: 9,
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
  },

  gapTop: {
    display: "flex",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 10,
    fontSize: 14,
  },

  importance: {
    color: "#7c3aed",
    fontSize: 12,
    fontWeight: 700,
  },

  itemText: {
    color: "#64748b",
    fontSize: 13,
    lineHeight: 1.7,
    marginBottom: 0,
  },

  improvedSummary: {
    background: "#f8fafc",
    borderLeft: "4px solid #2563eb",
    padding: 18,
    borderRadius: 8,
    color: "#334155",
    lineHeight: 1.8,
    fontSize: 14,
  },

  newAnalysisButton: {
    padding: "13px 22px",
    background: "#111827",
    color: "white",
    border: 0,
    borderRadius: 8,
    fontWeight: 700,
    cursor: "pointer",
    marginTop: 10,
  },
};
