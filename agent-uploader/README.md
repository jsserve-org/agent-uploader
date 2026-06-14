# Agent Uploader

A secure file upload platform for AI agents. Create single-use API keys and prompts that let AI agents (like Claude, GPT, etc.) upload files directly to your server. Files are automatically deleted after a configurable expiration period.

## Features

- **Single-Use Keys** - Generate secure, single-use API keys for each upload
- **Prompt Templates** - Create reusable prompts with placeholders for API URL, upload key, and expiration
- **Auto-Expiration** - Files automatically expire after a user-configured time (default 24 hours)
- **Secure Authentication** - GitHub OAuth and email/password via Better Auth
- **Simple API** - Easy curl-based integration for any AI agent

## Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org)
- **Styling**: [Tailwind CSS](https://tailwindcss.com) + [shadcn/ui](https://ui.shadcn.com)
- **Auth**: [Better Auth](https://www.better-auth.com)
- **Database**: PostgreSQL + [Drizzle ORM](https://orm.drizzle.team)
- **Runtime**: Node.js 22
- **Package Manager**: pnpm

## Quick Start

### Prerequisites

- Node.js 22+
- PostgreSQL 16+
- pnpm

### Environment Setup

1. Clone the repository
2. Copy `.env.example` to `.env` (or use the provided `.env` for local dev)
3. Update environment variables:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/agent_uploader
BETTER_AUTH_SECRET=your-secret-key
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Install & Run

```bash
pnpm install
pnpm db:generate    # Generate migration
pnpm db:migrate     # Run migration
pnpm dev            # Start dev server
```

Open [http://localhost:3000](http://localhost:3000).

### Docker

```bash
docker-compose up -d
```

This starts PostgreSQL and the Next.js app. Migrations run automatically on container start.

## Usage

1. **Sign in** with GitHub or email/password
2. **Create a Key** in the Keys tab - set an expiration time for uploaded files
3. **Create a Prompt** in the Prompts tab - associate it with your key
4. **Copy the prompt** and give it to your AI agent
5. The AI agent uses the provided curl command to upload files
6. Files appear in your Uploads dashboard with expiration timers

## API

Upload a file:

```bash
curl -X POST https://your-domain.com/api/upload \
  -H "x-upload-key: YOUR_SINGLE_USE_KEY" \
  -F "file=@your-file.apk"
```

Response:

```json
{
  "success": true,
  "uploadId": "abc123",
  "downloadUrl": "https://your-domain.com/api/files/abc123",
  "fileName": "your-file.apk",
  "fileSize": 12345678,
  "expiresAt": "2024-01-25T10:00:00Z"
}
```

## Deployment

### GitHub Container Registry

Push a git tag to trigger the GitHub Actions workflow:

```bash
git tag v1.0.0
git push origin v1.0.0
```

The workflow uses Blacksmith builders and publishes to `ghcr.io/jsserve-org/agent-uploader`.

### Docker Compose Production

Update environment variables in `docker-compose.yml` and run:

```bash
docker-compose up -d
```

## License

MIT
