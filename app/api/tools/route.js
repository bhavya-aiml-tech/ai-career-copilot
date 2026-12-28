
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

const prompts = {
  "cover-letter": ({ resume, jobDescription, tone }) => `
Create a professional, personalized cover letter.

RESUME:
${resume}

JOB DESCRIPTION:
${jobDescription}

WRITING STYLE: ${tone || "Professional"}

Requirements:
- Identify relevant skills and experience from the resume.
- Match them with the job requirements.
- Write a polished, professional cover letter.
- Use proper paragraphs and greeting.
- Never invent qualifications, experience or achievements.
- Do not add explanations outside the letter.
`,

  interview: ({ resume, jobDescription }) => `
You are an expert technical recruiter and interview coach.

Analyze the candidate's resume and target job description.

CANDIDATE RESUME:
${resume}

TARGET JOB DESCRIPTION:
${jobDescription}

Create a complete interview preparation report using these sections:

1. INTERVIEW OVERVIEW
Explain the role and the important areas the candidate should prepare for.

2. TECHNICAL INTERVIEW QUESTIONS
Create 8 relevant technical questions based on the job description.
Give a clear suggested answer for each.

3. RESUME-BASED QUESTIONS
Create 5 questions based on the candidate's actual resume.
Give suggested answers grounded in the supplied resume.

4. HR INTERVIEW QUESTIONS
Create 5 common HR questions with professional sample answers.

5. SCENARIO-BASED QUESTIONS
Create 3 realistic workplace scenarios and suggested approaches.

6. IMPORTANT SKILLS TO REVISE
List the most relevant skills and topics to review before the interview.

7. INTERVIEW TIPS
Give 5 practical preparation tips.

IMPORTANT:
- Use clear headings and numbered questions.
- Answers should be understandable and useful.
- Do not invent candidate experience.
- If information is missing, clearly say so.
- Tailor every section to the supplied resume and job description.
`,

  "job-finder": ({ resume, message }) => `
You are an expert career and job-search assistant.

CANDIDATE RESUME:
${resume}

PREFERRED ROLE OR INDUSTRY:
${message || "Recommend suitable roles based on the resume."}

Create a structured report with:
1. Best matching job roles.
2. Why each role matches the candidate.
3. Relevant skills.
4. Suggested job search keywords.
5. Skills that could improve employability.
6. Recommended job-search strategy.

Do not invent live job vacancies or claim that a company is hiring.
`,

  roadmap: ({ resume, jobDescription }) => `
You are an expert career development mentor.

RESUME:
${resume}

CAREER TARGET / JOB DESCRIPTION:
${jobDescription}

Create a practical career roadmap with:
1. Current skill assessment.
2. Skills required for the target role.
3. Beginner learning phase.
4. Intermediate learning phase.
5. Advanced learning phase.
6. Practical projects to build.
7. Portfolio recommendations.
8. Suggested milestones.
9. Final job-readiness checklist.

Make the roadmap realistic and personalized.
`,

  chatbot: ({ message }) => `
You are an intelligent AI Career Copilot.

Answer the user's career question clearly and practically.

USER QUESTION:
${message}

Provide:
- A direct answer.
- Useful steps.
- Examples where appropriate.
- A short actionable conclusion.

Stay focused on career development, education, skills and job preparation.
`,

"skill-analysis": ({ resume, jobDescription }) => `
You are an expert career skills analyst.

Analyze the candidate's resume against the job description.

Resume:
${resume}

Job Description:
${jobDescription}

Generate a detailed Skill Gap Analysis with these sections:

1. Candidate's Existing Skills
2. Matched Skills
3. Missing Technical Skills
4. Missing Soft Skills
5. Skill Gap Summary
6. Priority Skills to Learn
7. Recommended Learning Resources
8. 30-Day Learning Roadmap
9. Project Recommendations
10. Final Career Recommendations

Clearly distinguish between skills demonstrated in the resume
and skills merely mentioned in the job description.

Do not invent candidate experience or qualifications.

Format the result with clear headings and bullet points.
`
};
export async function POST(request) {
  try {
    const body = await request.json();

    const {
      tool,
      resume = "",
      jobDescription = "",
      message = "",
      tone = "Professional"
    } = body;

    if (!prompts[tool]) {
      return Response.json(
        { success: false, error: "Invalid tool selected." },
        { status: 400 }
      );
    }

    if (prompts[tool] && tool !== "chatbot" && !resume.trim()) {
      return Response.json(
        { success: false, error: "Please provide your resume." },
        { status: 400 }
      );
    }

    if (
      ["cover-letter", "interview", "roadmap", "skill-analysis"].includes(tool) &&
      !jobDescription.trim()
    ) {
      return Response.json(
        { success: false, error: "Please provide the job description." },
        { status: 400 }
      );
    }

    if (tool === "chatbot" && !message.trim()) {
      return Response.json(
        { success: false, error: "Please enter your question." },
        { status: 400 }
      );
    }

    const prompt = prompts[tool]({
      resume,
      jobDescription,
      message,
      tone
    });

    const response = await ai.models.generateContent({
      model,
      contents: prompt
    });

    const result = response.text;

    if (!result) {
      throw new Error("AI returned an empty response.");
    }

    return Response.json({
      success: true,
      result
    });

  } catch (error) {
    console.error("AI Tools API Error:", error);

    return Response.json(
      {
        success: false,
        error: error.message || "AI generation failed."
      },
      { status: 500 }
    );
  }
}
