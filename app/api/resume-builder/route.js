
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

const model =
  process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

export async function POST(request) {
  try {
    const { resume, jobDescription, analysis } =
      await request.json();

    if (!resume?.trim()) {
      return Response.json(
        { success: false, error: "Resume is required." },
        { status: 400 }
      );
    }

   
const prompt = `
You are a senior professional resume designer and ATS resume specialist.

Your task is to transform the candidate's original information into
a FORMAL, PROFESSIONAL, JOB-READY RESUME DOCUMENT.

ORIGINAL RESUME:
${resume}

TARGET JOB DESCRIPTION:
${jobDescription || "Not provided"}

RESUME ANALYSIS:
${JSON.stringify(analysis || {})}

IMPORTANT OUTPUT FORMAT:

Return a properly structured resume, NOT a paragraph,
NOT an explanation, and NOT a general information report.

Use this exact professional structure wherever
the candidate has relevant information:

[ CANDIDATE FULL NAME ]

[ Phone ] | [ Email ] | [ Location ] | [ LinkedIn ] | [ Portfolio ]

PROFESSIONAL SUMMARY
Write a concise professional summary based only on
the candidate's actual information.

TECHNICAL SKILLS
Organize actual skills into relevant categories.

PROFESSIONAL EXPERIENCE
For each actual position include:
- Job Title
- Company Name
- Employment Dates
- 3-5 achievement or responsibility bullet points.

EDUCATION
Include:
- Degree
- Institution
- Graduation Year
- Relevant academic details if supplied.

PROJECTS
For each actual project include:
- Project Name
- Technologies Used
- Project Description
- Contributions and outcomes if supplied.

CERTIFICATIONS
Include only certifications actually provided.

ACHIEVEMENTS
Include only verified achievements supplied by the candidate.

ADDITIONAL INFORMATION
Include relevant languages or other details if provided.

DESIGN AND WRITING RULES:
1. Use uppercase section headings.
2. Keep candidate name at the top.
3. Use clear section separation.
4. Use professional, concise bullet points.
5. Use consistent formatting.
6. Prioritize information relevant to the target job.
7. Correct grammar and improve professional wording.
8. Remove repetitive statements.
9. Do not write conversational explanations.
10. Do not output markdown code fences.
11. Do not invent missing information.
12. Do not invent companies, dates, degrees,
    certifications, skills, achievements or metrics.
13. Omit sections for which no factual information exists.
14. Do not include placeholders or fabricated contact details.

Return ONLY the final professional resume document.
`;


    const response = await ai.models.generateContent({
      model,
      contents: prompt
    });

    const result = response.text;

    if (!result) {
      throw new Error("Empty resume response.");
    }

    return Response.json({
      success: true,
      resume: result
    });

  } catch (error) {
    console.error("Resume Builder Error:", error);

    return Response.json(
      {
        success: false,
        error: error.message || "Resume generation failed."
      },
      { status: 500 }
    );
  }
}
