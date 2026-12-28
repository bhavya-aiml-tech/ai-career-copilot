
"use client";

import { useState } from "react";
import { useCareer } from "../context/CareerContext";
import * as pdfjsLib from "pdfjs-dist";
import Tesseract from "tesseract.js";

pdfjsLib.GlobalWorkerOptions.workerSrc =
  `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

export default function ResumeUpload() {
  const { saveCareerProfile, careerProfile } = useCareer();
  const [extractedResume, setExtractedResume] = useState("");
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleUpload(event) {
    const file = event.target.files?.[0];

    setError("");
    setSuccess("");

    if (!file) return;

    if (file.type !== "application/pdf") {
      setError("Please upload a PDF file.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("PDF size must be below 10 MB.");
      return;
    }

    try {
      setLoading(true);

      const buffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({
        data: new Uint8Array(buffer)
      }).promise;

      
let extractedText = "";

for (let i = 1; i <= pdf.numPages; i++) {
  const page = await pdf.getPage(i);

  // First try normal PDF text extraction
  const content = await page.getTextContent();

  let pageText = content.items
    .map(item => item.str)
    .join(" ")
    .trim();

  // If no text exists, use OCR
  if (!pageText) {
    const viewport = page.getViewport({ scale: 2 });

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");

    canvas.width = viewport.width;
    canvas.height = viewport.height;

    await page.render({
      canvasContext: context,
      viewport
    }).promise;

    const image = canvas.toDataURL("image/png");

    const ocrResult = await Tesseract.recognize(
      image,
      "eng"
    );

    pageText = ocrResult.data.text.trim();
  }

  extractedText += pageText + "\n";
}

if (!extractedText.trim()) {
  throw new Error(
    "Unable to extract text. Please upload a clearer PDF."
  );
}


     setExtractedResume(extractedText.trim());
setUploadedFileName(file.name);

setSuccess("Resume extracted successfully. Click Apply to use it.");

      setSuccess("Resume uploaded and connected successfully!");

    } catch (err) {
      console.error("PDF Upload Error:", err);
      setError(err.message || "Unable to read PDF.");
    } finally {
      setLoading(false);
      event.target.value = "";
    }
  }

  return (
    <div style={{
      padding: "22px",
      border: "1px solid #dbe3ee",
      borderRadius: "12px",
      marginBottom: "20px",
      background: "#fff"
    }}>
      <h3 style={{
        fontSize: "19px",
        fontWeight: "bold",
        marginBottom: "10px"
      }}>
        Upload Your Resume PDF
      </h3>

      <input
        type="file"
        accept="application/pdf,.pdf"
        onChange={handleUpload}
        disabled={loading}
      />

      {loading && <p>Reading your resume...</p>}

      {success && (
        <p style={{ color: "green", marginTop: "12px" }}>
          {success}
        </p>
      )}
{extractedResume && (
  <button
    onClick={() => {
      saveCareerProfile({
        originalResume: extractedResume,
        uploadedResumeName: uploadedFileName,
      });

      setSuccess("Resume applied successfully!");
      setExtractedResume("");
    }}
    style={{
      marginTop: "12px",
      padding: "10px 20px",
      background: "#2563eb",
      color: "#fff",
      border: "none",
      borderRadius: "8px",
      cursor: "pointer",
    }}
  >
    Apply This Resume
  </button>
)}
      {error && (
        <p style={{ color: "red", marginTop: "12px" }}>
          {error}
        </p>
      )}

      {careerProfile.originalResume?.trim() &&
      careerProfile.uploadedResumeName && (
        <p style={{ marginTop: "12px", color: "#2563eb" }}>
          Connected resume: {careerProfile.uploadedResumeName}
        </p>
      )}
    </div>
  );
}
