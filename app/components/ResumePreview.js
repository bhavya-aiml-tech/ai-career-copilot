
"use client";

import { useRef, useState } from "react";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

export default function ResumePreview({ resume }) {
  const resumeRef = useRef(null);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");

  if (!resume) return null;

  const sections = resume.split(
    /\n(?=[A-Z][A-Z &/]{2,}\s*$)/m
  );

  // PRINT RESUME
  function handlePrint() {
    setError("");
    window.print();
  }

  // DOWNLOAD RESUME AS PDF
  async function handleDownloadPDF() {
    if (!resumeRef.current || downloading) return;

    try {
      setDownloading(true);
      setError("");

      const canvas = await html2canvas(resumeRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false
      });

      const pdf = new jsPDF("p", "mm", "a4");

      const pageWidth = 210;
      const pageHeight = 297;

      const pageCanvasHeight =
        (canvas.width * pageHeight) / pageWidth;

      let position = 0;
      let pageNumber = 0;

      while (position < canvas.height) {
        const currentHeight = Math.min(
          pageCanvasHeight,
          canvas.height - position
        );

        const pageCanvas = document.createElement("canvas");
        pageCanvas.width = canvas.width;
        pageCanvas.height = currentHeight;

        const context = pageCanvas.getContext("2d");

        if (!context) {
          throw new Error("Could not create PDF page.");
        }

        context.fillStyle = "#ffffff";
        context.fillRect(
          0,
          0,
          pageCanvas.width,
          pageCanvas.height
        );

        context.drawImage(
          canvas,
          0,
          position,
          canvas.width,
          currentHeight,
          0,
          0,
          canvas.width,
          currentHeight
        );

        const imageData = pageCanvas.toDataURL("image/jpeg", 0.95);

        if (pageNumber > 0) {
          pdf.addPage();
        }

        const imageHeight =
          (currentHeight * pageWidth) / canvas.width;

        pdf.addImage(
          imageData,
          "JPEG",
          0,
          0,
          pageWidth,
          imageHeight
        );

        position += currentHeight;
        pageNumber++;
      }

      const firstLine = resume
        .split("\n")[0]
        .replace(/[^a-z0-9]/gi, "_")
        .slice(0, 40);

      pdf.save(`${firstLine || "My_Resume"}.pdf`);

    } catch (err) {
      console.error("PDF Download Error:", err);
      setError("Unable to download PDF. Please try again.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="resume-preview-wrapper" style={{
      marginTop: "30px",
      padding: "28px",
      background: "#e9edf3",
      borderRadius: "14px"
    }}>

      {/* RESUME DOCUMENT */}
      <div
        ref={resumeRef}
        className="resume-document"
        style={{
          maxWidth: "850px",
          margin: "auto",
          background: "#ffffff",
          color: "#1e293b",
          padding: "55px",
          boxShadow: "0 5px 25px rgba(0,0,0,0.08)",
          fontFamily: "Arial, sans-serif",
          boxSizing: "border-box"
        }}
      >
        <div style={{
          borderBottom: "3px solid #1e3a5f",
          paddingBottom: "20px",
          marginBottom: "25px"
        }}>
          <h2 style={{
            fontSize: "26px",
            fontWeight: "bold",
            color: "#17365d",
            margin: 0
          }}>
            {resume.split("\n")[0]}
          </h2>

          <p style={{
            whiteSpace: "pre-wrap",
            fontSize: "13px",
            color: "#475569",
            marginTop: "8px"
          }}>
            {resume.split("\n")[1]}
          </p>
        </div>

        <div style={{
          whiteSpace: "pre-wrap",
          lineHeight: "1.8",
          fontSize: "14px",
          overflowWrap: "break-word"
        }}>
          {sections.slice(1).join("\n").trim() || resume}
        </div>
      </div>

      {/* ACTION BUTTONS - OUTSIDE RESUME */}
      <div
        className="resume-actions"
        style={{
          display: "flex",
          justifyContent: "center",
          gap: "14px",
          flexWrap: "wrap",
          marginTop: "25px"
        }}
      >
        <button
          type="button"
          onClick={handlePrint}
          style={{
            padding: "13px 24px",
            background: "#17365d",
            color: "#fff",
            border: 0,
            borderRadius: "7px",
            cursor: "pointer",
            fontWeight: "600"
          }}
        >
          🖨️ Print Resume
        </button>

        <button
          type="button"
          onClick={handleDownloadPDF}
          disabled={downloading}
          style={{
            padding: "13px 24px",
            background: downloading ? "#64748b" : "#15803d",
            color: "#fff",
            border: 0,
            borderRadius: "7px",
            cursor: downloading ? "not-allowed" : "pointer",
            fontWeight: "600",
            opacity: downloading ? 0.7 : 1
          }}
        >
          {downloading
            ? "⏳ Generating PDF..."
            : "⬇️ Download PDF"}
        </button>
      </div>

      {error && (
        <p style={{
          color: "#dc2626",
          textAlign: "center",
          marginTop: "14px"
        }}>
          {error}
        </p>
      )}

      {/* PRINT STYLES */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden !important;
          }

          .resume-document,
          .resume-document * {
            visibility: visible !important;
          }

          .resume-document {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: none !important;
            padding: 15mm !important;
            margin: 0 !important;
            box-shadow: none !important;
          }

          .resume-actions {
            display: none !important;
          }

          .resume-preview-wrapper {
            background: white !important;
            padding: 0 !important;
            margin: 0 !important;
          }

          @page {
            size: A4;
            margin: 10mm;
          }
        }
      `}</style>
    </div>
  );
}