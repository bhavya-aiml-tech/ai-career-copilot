# AI Career Copilot

## Project Overview

AI Career Copilot is an AI-powered career assistance platform designed to help users improve their job preparation through personalized AI-generated guidance.

## Technologies Used

- Next.js
- React.js
- JavaScript
- Google Gemini API
- HTML and CSS

## Features

1. Resume Analyzer – Analyzes resumes against job descriptions.
2. Cover Letter Generator – Generates personalized cover letters.
3. Interview Preparation – Generates interview questions and suggested answer outlines.
4. Job Finder Assistant – Suggests suitable job roles and search keywords.
5. Career Roadmap – Creates structured learning roadmaps.
6. AI Career Chatbot – Answers career-related questions.

## Installation

1. Install Node.js.
2. Open the project folder in VS Code.
3. Run `npm install`.
4. Create `.env.local` in the project root.
5. Add your Google Gemini API key.

Example:

`GEMINI_API_KEY=YOUR_API_KEY`

`GEMINI_MODEL=gemini-3.5-flash-lite`

6. Start the application:

`npm run dev`

7. Open `http://localhost:3000`.

## API Configuration

The application uses a server-side Next.js API route to communicate with Google Gemini.

Never expose your API key in frontend code or public repositories.

## Project Scope and Limitations

- AI-generated suggestions should be reviewed by users.
- Job Finder provides role suggestions and search strategies; it does not currently guarantee live job vacancies.
- AI-generated career guidance is informational and does not guarantee employment.

## Future Enhancements

- Live job listing integrations.
- User login and profiles.
- Saved analysis history.
- Downloadable PDF reports.
- Interactive interview practice.

## Author

[thupakula_bhavya]