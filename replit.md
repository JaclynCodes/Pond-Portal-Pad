# ProductiveSpace (PondPlanner) - Personal Productivity Dashboard

## Overview

ProductiveSpace is a full-stack personal productivity dashboard built as a "PondSpace" — a digital garden metaphor where tasks, files, calendar events, goals, and notes are managed through an organic lifecycle system. The app features a unique ".pond" conceptual framework with growth stages (pre-seed → bud → bloom → drift → trace), filing intents (seed, preserve, bless, archive, compost, etc.), and a "joule" energy tracking system that measures productivity as care-based well-being rather than raw output.

The application also includes "Jewel," an AI personality system ported from Python to JavaScript that powers an in-app chat interface called "Pond Chat." Jewel processes user input through attention and agency subsystems, providing contextual, personality-driven responses. A temporal attunement system can optionally fetch ethically-filtered news articles.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework**: React 18 with TypeScript, built with Vite
- **Routing**: Wouter (lightweight client-side router) — two routes: `/` and `/dashboard` both render the Dashboard page
- **State Management**: TanStack Query (React Query) for all server state; no Redux or other client state libraries
- **UI Components**: shadcn/ui (new-york style) built on Radix UI primitives, styled with Tailwind CSS and CSS variables
- **Form Handling**: React Hook Form with Zod validation via `@hookform/resolvers`
- **Styling Theme**: Synthwave/CRT aesthetic with neon colors (pink, cyan, purple, yellow) defined as CSS custom properties. Custom shimmer animations for the pond metaphor
- **Path Aliases**: `@/` maps to `client/src/`, `@shared/` maps to `shared/`

### Backend
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript (executed via `tsx` in development, bundled with `esbuild` for production)
- **API Pattern**: RESTful JSON API under `/api/` prefix with full CRUD for tasks, files, events, goals, notes, and messages
- **File Uploads**: Multer middleware storing files to an `uploads/` directory with 10MB size limit
- **Jewel AI System**: JavaScript port of a Python personality engine located in `server/jewel/`. Processes user messages through attention analysis (keyword/concept extraction, novelty scoring) and agency-based response selection (value alignment, authenticity scoring). Integrated into the messages API route
- **Temporal Attuner**: Optional news foraging system (`server/temporal-attuner.js`) that fetches from NewsAPI.org with ethical content filters. Requires `NEWS_API_KEY` environment variable
- **Vite Integration**: In development, Vite dev server runs as middleware on the Express server. In production, Express serves the built static files from `dist/public/`

### Database
- **Database**: PostgreSQL (configured for Neon serverless via `@neondatabase/serverless`)
- **ORM**: Drizzle ORM with `drizzle-zod` for automatic Zod schema generation from table definitions
- **Schema Location**: `shared/schema.ts` — shared between frontend and backend
- **Schema Push**: `drizzle-kit push` (no migration files, direct schema push to database)
- **Connection**: Uses WebSocket-based Neon serverless driver with connection pooling
- **Tables**:
  - `tasks` — title, description, completed, priority, dueDate, dueTime, growthStage, filingIntent, jouleValue
  - `files` — name, originalName, size, type, category, uploadDate, growthStage, filingIntent
  - `events` — title, description, date, time, color
  - `goals` — title, description, progress (0-100), color
  - `notes` — content, color, createdAt, growthStage, filingIntent, jouleValue
  - `messages` — content, sender, timestamp, messageType, jouleValue (for Pond Chat)
- **Required Environment Variable**: `DATABASE_URL` must be set to a PostgreSQL connection string

### Storage Layer
- `server/storage.ts` implements an `IStorage` interface with Drizzle ORM queries for all database operations
- All API routes delegate to this storage layer, keeping route handlers thin

### Key Design Patterns
- **Shared Schema**: The `shared/` directory contains Drizzle table definitions and Zod insert schemas used by both frontend (for type safety) and backend (for validation)
- **Pond Lifecycle Metadata**: Most entities carry `growthStage` and `filingIntent` fields that track their lifecycle in the "digital garden" metaphor
- **Joule Energy System**: Tasks and notes have `jouleValue` fields; the frontend JouleTracker component aggregates these into well-being metrics
- **Component Architecture**: Each dashboard section (tasks, files, calendar, goals, notes, chat, library) is a self-contained React component with its own data fetching via TanStack Query

### Build & Development
- **Dev**: `npm run dev` — runs tsx to execute the TypeScript server directly
- **Build**: `npm run build` — Vite builds the frontend to `dist/public/`, esbuild bundles the server to `dist/index.js`
- **Start**: `npm start` — runs the production bundle with Node.js
- **Type Check**: `npm run check` — runs TypeScript compiler in check mode
- **DB Push**: `npm run db:push` — pushes schema changes to the database

## External Dependencies

### Required Services
- **PostgreSQL Database**: Required. Configured for Neon serverless but compatible with standard PostgreSQL. Connection via `DATABASE_URL` environment variable
- **NewsAPI.org** (Optional): The temporal attuner fetches news articles for the Pond Chat's contextual awareness. Requires `NEWS_API_KEY` environment variable. The app functions fully without it

### Key npm Packages
- `@neondatabase/serverless` — PostgreSQL driver optimized for serverless/edge with WebSocket support
- `drizzle-orm` + `drizzle-kit` + `drizzle-zod` — ORM, migration tooling, and Zod schema generation
- `multer` — File upload handling middleware
- `@tanstack/react-query` — Server state management
- `wouter` — Client-side routing
- `date-fns` — Date manipulation utilities
- `zod` — Runtime validation
- Full suite of `@radix-ui` primitives via shadcn/ui components
- `lucide-react` — Icon library

### Replit-Specific
- `@replit/vite-plugin-runtime-error-modal` — Error overlay in development
- `@replit/vite-plugin-cartographer` — Dev tooling (development only, when `REPL_ID` is set)