
"use client";

import { useState } from "react";
import { useCareer } from "../context/CareerContext";
import ResumePreview from "./ResumePreview";

export default function ResumeCreator({
  resume,
  jobDescription,
  analysis
}) {
  const { saveCareerProfile } = useCareer();

  const [createdResume, setCreatedResume] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function createResume() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "/api/resume-builder",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            resume,
            jobDescription,
            analysis
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Resume creation failed."
        );
      }

      setCreatedResume(data.resume);

      saveCareerProfile({
        originalResume: resume,
        createdResume: data.resume,
        jobDescription,
        analysis
      });

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ marginTop: "24px" }}>
      <button
        onClick={createResume}
        disabled={loading || !resume?.trim()}
        style={{
          padding: "13px 22px",
          background: "#2563eb",
          color: "#ffffff",
          border: 0,
          borderRadius: "9px",
          fontWeight: "600",
          cursor: "pointer"
        }}
      >
        {loading
          ? "Creating Your Resume..."
          : "Create My Professional Resume"}
      </button>

      {error && (
        <p style={{ color: "red", marginTop: "12px" }}>
          {error}
        </p>
      )}

      {createdResume && (
        <ResumePreview resume={createdResume} />
      )}
    </div>
  );
}
