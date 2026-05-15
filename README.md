# RegIntel AI

Agentic regulatory intelligence and compliance platform for banking teams.

## Stack

- Next.js 14 App Router + TypeScript
- Tailwind CSS + local shadcn-style primitives
- Prisma + PostgreSQL
- JWT authentication + RBAC + CSRF protection
- LangChain + OpenAI integration with local fallback processing
- PDF, DOCX, and TXT ingestion
- Recharts analytics, exportable PDF/CSV/XLSX reports

## Local setup

1. Copy `.env.example` to `.env`.
2. Start PostgreSQL:
   ```bash
   docker compose up -d db
   ```
3. Install dependencies and initialize the database:
   ```bash
   npm install
   npx prisma migrate dev --name init
   npm run db:seed
   ```
4. Start the app:
   ```bash
   npm run dev
   ```
5. Sign in with:
   - `admin@regintel.local`
   - `RegIntel!2026`

## Production deployment

1. Set strong values for `JWT_SECRET`, `DATABASE_URL`, and SMTP settings.
2. Set `OPENAI_API_KEY` to enable live LLM summarization and embeddings.
3. Build and run:
   ```bash
   docker compose up --build
   ```
4. Store `storage/uploads` and `storage/evidence` on persistent encrypted storage in production.
5. Terminate TLS at the ingress layer and restrict database access to the application network.

## Functional modules

- Public SaaS landing page
- Login, signup, password reset, JWT sessions
- Executive dashboard
- Regulation upload and AI ingestion pipeline
- Multi-agent workflow visualization
- Regulation comparison and semantic retrieval
- MAP lifecycle, evidence, comments, approvals, SLA sweep
- Department dashboards
- Audit center with exports
- Notification center with optional SMTP email
- Admin user management
- Analytics center and compliance exports

## Notes

- Without `OPENAI_API_KEY`, the app remains functional using deterministic local analysis and local embeddings.
- The seed script creates roles, departments, users, regulations, tasks, notifications, and indexed sample documents.
