
import * as pdfjsLib from "pdfjs-dist";

pdfjsLib.GlobalWorkerOptions.workerSrc =
  new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).href;

const $ = id => document.getElementById(id);

let latestResult = null;

function addItems(id, items) {
  const list = $(id);
  list.replaceChildren();

  (Array.isArray(items) ? items : []).forEach(item => {
    const li = document.createElement("li");
    li.textContent = typeof item === "string"
      ? item : JSON.stringify(item);
    list.appendChild(li);
  });
}

function renderResult(data) {
  latestResult = data;

  $("score").textContent = data.ats_score;
  $("circleScore").textContent = data.ats_score + "%";
  $("scoreCircle").style.borderColor =
    data.ats_score >= 70 ? "#16a34a" :
    data.ats_score >= 40 ? "#d97706" : "#dc2626";

  $("matchSummary").textContent = data.match_summary;
  $("improvedSummary").textContent = data.improved_summary;

  addItems("strengths", data.strengths);
  addItems("missingKeywords", data.missing_keywords);
  addItems("matchedSkills", data.matched_skills);
  addItems("improvements", data.improvements);
  addItems("interviewQuestions", data.interview_questions);
  addItems("learningRoadmap", data.learning_roadmap);

  const gaps = $("skillGaps");
  gaps.replaceChildren();

  (data.skill_gaps || []).forEach(gap => {
    const item = document.createElement("div");
    const heading = document.createElement("strong");
    const detail = document.createElement("p");

    heading.textContent =
      `${gap.skill} — ${gap.importance}`;

    detail.textContent = gap.recommendation;

    item.append(heading, detail);
    gaps.appendChild(item);
  });

  $("results").classList.remove("hidden");
  $("results").scrollIntoView({ behavior: "smooth" });
}

async function analyze() {
  const resume = $("resume").value.trim();
  const jobDescription = $("jobDescription").value.trim();

  if (!resume || !jobDescription) {
    $("status").textContent =
      "Please provide both resume and job description.";
    return;
  }

  $("analyzeBtn").disabled = true;
  $("status").textContent = "Gemini is analyzing your documents...";

  try {
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resume, jobDescription })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Analysis failed.");
    }

    renderResult(data);
    saveHistory(data);

    $("status").textContent = "Analysis completed successfully!";
  } catch (error) {
    $("status").textContent = error.message;
  } finally {
    $("analyzeBtn").disabled = false;
  }
}

function saveHistory(data) {
  const history = JSON.parse(
    localStorage.getItem("careerHistory") || "[]"
  );

  history.unshift({
    date: new Date().toLocaleString(),
    score: data.ats_score,
    summary: data.match_summary,
    result: data
  });

  localStorage.setItem(
    "careerHistory",
    JSON.stringify(history.slice(0, 10))
  );

  showHistory();
}

function showHistory() {
  const history = JSON.parse(
    localStorage.getItem("careerHistory") || "[]"
  );

  const container = $("historyList");
  container.replaceChildren();

  if (!history.length) {
    container.textContent = "No saved analyses yet.";
    return;
  }

  history.forEach((entry, index) => {
    const item = document.createElement("div");
    item.className = "history-item";

    const title = document.createElement("strong");
    title.textContent =
      `${entry.date} — ${entry.score}/100`;

    const description = document.createElement("p");
    description.textContent = entry.summary;

    const button = document.createElement("button");
    button.className = "secondary";
    button.textContent = "View Report";

    button.addEventListener("click", () => {
      renderResult(history[index].result);
    });

    item.append(title, description, button);
    container.appendChild(item);
  });
}

$("pdfUpload").addEventListener("change", async event => {
  const file = event.target.files[0];
  if (!file) return;

  if (file.type !== "application/pdf" || file.size > 5 * 1024 * 1024) {
    $("pdfStatus").textContent =
      "Choose a PDF file smaller than 5 MB.";
    event.target.value = "";
    return;
  }

  try {
    $("pdfStatus").textContent = "Extracting PDF text...";

    const buffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({
      data: new Uint8Array(buffer)
    }).promise;

    let text = "";

    for (let pageNumber = 1;
         pageNumber <= pdf.numPages;
         pageNumber++) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();

      text += content.items
        .map(item => item.str || "")
        .join(" ") + "\n";
    }

    if (!text.trim()) {
      throw new Error("No selectable text found in this PDF.");
    }

    $("resume").value = text.slice(0, 25000);
    $("pdfStatus").textContent = "PDF text extracted successfully.";
  } catch (error) {
    $("pdfStatus").textContent = error.message;
  }
});

$("analyzeBtn").addEventListener("click", analyze);

$("themeToggle").addEventListener("click", () => {
  document.body.classList.toggle("dark");
});

$("clearHistory").addEventListener("click", () => {
  if (confirm("Delete all saved analysis history?")) {
    localStorage.removeItem("careerHistory");
    showHistory();
  }
});

$("downloadBtn").addEventListener("click", () => {
  if (!latestResult) return;

  const report = [
    "AI CAREER COPILOT REPORT",
    "========================",
    `Estimated match score: ${latestResult.ats_score}/100`,
    "",
    "SUMMARY",
    latestResult.match_summary,
    "",
    "STRENGTHS",
    ...(latestResult.strengths || []),
    "",
    "MISSING KEYWORDS",
    ...(latestResult.missing_keywords || []),
    "",
    "IMPROVEMENTS",
    ...(latestResult.improvements || []),
    "",
    "SKILL GAPS",
    ...(latestResult.skill_gaps || []).map(
      g => `${g.skill}: ${g.recommendation}`
    ),
    "",
    "IMPROVED SUMMARY",
    latestResult.improved_summary,
    "",
    "INTERVIEW QUESTIONS",
    ...(latestResult.interview_questions || []),
    "",
    "LEARNING ROADMAP",
    ...(latestResult.learning_roadmap || []),
    "",
    "Note: AI-generated estimates, not an actual employer ATS score."
  ].join("\n");

  const blob = new Blob([report], {
    type: "text/plain;charset=utf-8"
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "career-analysis-report.txt";
  link.click();

  URL.revokeObjectURL(url);
});

showHistory();
