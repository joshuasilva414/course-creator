# CourseForge AI

![CourseForge AI](https://placehold.co/1200x400/png?text=CourseForge+AI)

**CourseForge AI** is an intelligent course generation platform that empowers educators and creators to build comprehensive curriculums in seconds. Just describe your topic, and our AI agents will orchestrate the creation of lessons, interactive quizzes, video scripts, and reading materials.

## Features

- 🧠 **AI-Powered Curriculum Design**: Instantly generate structured modules and lessons tailored to any skill level.
- 📚 **Multi-Modal Content Generation**:
  - **Durable Workflows**: robust, long-running processes that handle complex content generation.
  - **Video Scripts**: Ready-to-record scripts for video lessons.
  - **Interactive Quizzes**: Engaging assessments to test learner knowledge.
  - **Reading Materials**: Detailed markdown articles for in-depth learning.
- 🔐 **Secure Authentication**: Integrated with Better Auth for secure user management.
- 🎨 **Modern UI**: Built with Next.js 15, Tailwind CSS v4, and a clean, responsive design.

## Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Database**: [Turso](https://turso.tech/) (LibSQL) + [Drizzle ORM](https://orm.drizzle.team/)
- **AI & Workflow**: [Vercel AI SDK](https://sdk.vercel.ai/docs), [OpenAI](https://openai.com/), and [Vercel Workflow](https://vercel.com/docs/workflow)
- **Authentication**: [Better Auth](https://better-auth.com/)

## Getting Started

Follow these steps to set up the project locally.

### Prerequisites

- Node.js 18+
- pnpm (recommended) or npm/yarn
- A [Turso](https://turso.tech/) database
- An [OpenAI](https://openai.com/) API key

### Installation

1.  **Clone the repository:**

    ```bash
    git clone https://github.com/joshuasilva414/course-creator.git
    cd course-creator
    ```

2.  **Install dependencies:**

    ```bash
    pnpm install
    ```

3.  **Environment Setup:**

    Copy the example environment file and update it with your credentials:

    ```bash
    cp .env.example .env.local
    ```

    Open `.env.local` and fill in the following:

    ```env
    TURSO_DATABASE_URL=libsql://your-db.turso.io
    TURSO_AUTH_TOKEN=your-turso-token
    BETTER_AUTH_SECRET=your-random-secret
    BETTER_AUTH_URL=http://localhost:3000
    OPENAI_API_KEY=sk-your-openai-key
    ```

4.  **Database Setup:**

    Push the database schema to your Turso instance:

    ```bash
    pnpm drizzle-kit push
    ```

5.  **Run the application:**

    ```bash
    pnpm dev
    ```

    Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

- \`app/\`: Next.js App Router pages and API routes.
- \`lib/\`: Shared utilities, database schema, and AI agents.
  - \`agents/\`: Specialized AI agents for different content types.
  - \`workflows/\`: Durable workflow definitions.
  - \`db/\`: Drizzle ORM configuration and schema.
- \`public/\`: Static assets.

## License

[MIT](LICENSE)
