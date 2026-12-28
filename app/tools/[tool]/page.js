
import AITool from "../../components/AITool";

const validTools = [
  "cover-letter",
  "interview",
  "job-finder",
  "roadmap",
  "chatbot",
   "skill-analysis"
];

export default async function ToolPage({ params }) {
  const { tool } = await params;

  if (!validTools.includes(tool)) {
    return (
      <main className="min-h-screen bg-[#f4f6fb] p-10">
        <h1 className="text-2xl font-bold">
          Feature not found
        </h1>
        <a href="/" className="text-blue-600 underline">
          Return to Dashboard
        </a>
      </main>
    );
  }

  return <AITool tool={tool} />;
}
