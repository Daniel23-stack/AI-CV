# AI Resume Builder Platform (SaaS)

A comprehensive SaaS-level AI Resume Builder Platform built with Angular, NestJS, PostgreSQL, OpenAI, Redis, and Stripe.

## Features

- **AI-Powered Resume Optimization**: Optimize resumes based on job descriptions using OpenAI embeddings
- **Cover Letter Generation**: AI-generated cover letters tailored to job descriptions
- **Template System**: Multiple resume templates with customization options
- **PDF Generation**: Download resumes and cover letters as PDFs
- **Subscription System**: Stripe integration for subscription management (Free, Pro, Enterprise tiers)
- **Caching & Rate Limiting**: Redis-based caching and rate limiting for AI endpoints
- **JWT Authentication**: Secure user authentication and authorization
- **User Analytics**: Track user activity and generate analytics dashboards

## Tech Stack

- **Frontend**: Angular 17 (Standalone Components)
- **Backend**: NestJS (TypeScript)
- **Database**: PostgreSQL with Prisma ORM
- **Cache**: Redis
- **AI**: OpenAI API (GPT-4, Embeddings)
- **Payments**: Stripe
- **PDF Generation**: PDFKit

## Project Structure

```
cv-builder/
├── backend/          # NestJS backend API
├── frontend/         # Angular frontend
├── docker-compose.yml # PostgreSQL + Redis services
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js 20+
- Docker and Docker Compose
- PostgreSQL (or use Docker)
- Redis (or use Docker)

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

4. Update `.env` with your configuration:
```
DATABASE_URL=postgresql://cvbuilder:cvbuilder123@localhost:5432/cv_builder
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret-key
OPENAI_API_KEY=your-openai-api-key
STRIPE_SECRET_KEY=your-stripe-secret-key
STRIPE_WEBHOOK_SECRET=your-stripe-webhook-secret
PORT=3000
FRONTEND_URL=http://localhost:4200
```

5. Start PostgreSQL and Redis with Docker:
```bash
docker-compose up -d
```

6. Run Prisma migrations:
```bash
npm run prisma:generate
npm run prisma:migrate
```

7. Start the backend server:
```bash
npm run start:dev
```

The API will be available at `http://localhost:3000`
API documentation (Swagger) at `http://localhost:3000/api`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The frontend will be available at `http://localhost:4200`

## API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user
- `POST /auth/profile` - Get user profile

### Resumes
- `GET /resumes` - Get all resumes
- `POST /resumes` - Create new resume
- `GET /resumes/:id` - Get resume by ID
- `PATCH /resumes/:id` - Update resume
- `DELETE /resumes/:id` - Delete resume
- `POST /resumes/:id/optimize` - Optimize resume with AI
- `GET /resumes/:id/pdf` - Download resume as PDF

### Cover Letters
- `GET /cover-letters` - Get all cover letters
- `POST /cover-letters` - Generate cover letter
- `GET /cover-letters/:id` - Get cover letter by ID
- `PATCH /cover-letters/:id` - Update cover letter
- `DELETE /cover-letters/:id` - Delete cover letter
- `GET /cover-letters/:id/pdf` - Download cover letter as PDF

### Templates
- `GET /templates` - Get all templates
- `GET /templates/:id` - Get template by ID

### Subscriptions
- `POST /subscriptions/create-checkout-session` - Create Stripe checkout
- `POST /subscriptions/webhook` - Stripe webhook endpoint
- `GET /subscriptions/status` - Get subscription status

### Analytics
- `POST /analytics/track` - Track analytics event
- `GET /analytics/dashboard` - Get dashboard statistics
- `GET /analytics` - Get user analytics

## Environment Variables

See `backend/.env.example` for all required environment variables.

## Docker

Start services:
```bash
docker-compose up -d
```

Stop services:
```bash
docker-compose down
```

## Development

### Backend
- Development: `npm run start:dev`
- Production: `npm run build && npm run start:prod`

### Frontend
- Development: `npm start`
- Production: `npm run build`

## License

MIT

