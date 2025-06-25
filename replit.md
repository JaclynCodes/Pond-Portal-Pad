# ProductiveSpace - Personal Productivity Dashboard

## Overview

ProductiveSpace is a full-stack web application that serves as a personal productivity dashboard. It provides users with an integrated workspace to manage tasks, files, calendar events, goals, and quick notes. The application features a modern, responsive design built with React and shadcn/ui components, backed by a PostgreSQL database and Express.js server.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized production builds
- **UI Library**: shadcn/ui components based on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens and CSS variables
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js for REST API endpoints
- **Database ORM**: Drizzle ORM with PostgreSQL
- **File Handling**: Multer for file upload management
- **Development**: tsx for TypeScript execution in development

### Database Design
- **Primary Database**: PostgreSQL (configured for Neon serverless)
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Tables**: tasks, files, events, goals, notes with appropriate relationships and constraints

## Key Components

### Frontend Components
1. **Dashboard Layout**: Main dashboard with grid-based responsive layout
2. **Task Management**: Task creation, editing, completion tracking with priority levels
3. **File Management**: File upload, categorization, and storage with drag-and-drop support
4. **Calendar Widget**: Monthly calendar view with event management
5. **Goal Tracking**: Progress tracking with visual indicators
6. **Quick Notes**: Sticky note-style note taking with color coding
7. **Navigation**: Responsive navigation with search functionality
8. **Mobile Support**: Mobile-first design with dedicated mobile navigation

### Backend Services
1. **Task Service**: CRUD operations for task management
2. **File Service**: File upload, storage, and metadata management
3. **Event Service**: Calendar event management
4. **Goal Service**: Goal creation and progress tracking
5. **Note Service**: Quick note management

### Shared Schema
- Centralized type definitions using Drizzle ORM
- Zod schema validation for API endpoints
- Type-safe data models shared between frontend and backend

## Data Flow

1. **Client Requests**: Frontend makes API requests using TanStack Query
2. **API Layer**: Express.js routes handle HTTP requests with validation
3. **Business Logic**: Service layer processes business rules and data transformations
4. **Data Persistence**: Drizzle ORM manages database operations with PostgreSQL
5. **Real-time Updates**: Query invalidation ensures UI stays synchronized with server state

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL serverless driver for Neon
- **drizzle-orm**: Type-safe ORM for database operations
- **@tanstack/react-query**: Server state management and caching
- **@radix-ui/***: Accessible UI component primitives
- **tailwindcss**: Utility-first CSS framework
- **zod**: TypeScript-first schema validation
- **wouter**: Minimalist routing for React

### Development Dependencies
- **tsx**: TypeScript execution for Node.js
- **vite**: Build tool and development server
- **@vitejs/plugin-react**: React support for Vite
- **@replit/vite-plugin-runtime-error-modal**: Development error handling

## Deployment Strategy

### Development Environment
- **Local Development**: Vite dev server with hot module replacement
- **Database**: PostgreSQL instance (configurable via DATABASE_URL)
- **File Storage**: Local filesystem in uploads directory
- **Port Configuration**: Development server runs on port 5000

### Production Build
- **Frontend**: Vite builds optimized static assets to dist/public
- **Backend**: ESBuild bundles server code to dist/index.js
- **Static Serving**: Express serves built frontend assets
- **Database Migrations**: Drizzle Kit manages schema updates

### Replit Configuration
- **Modules**: nodejs-20, web, postgresql-16
- **Auto-deployment**: Configured for autoscale deployment
- **Build Process**: npm run build compiles both frontend and backend
- **Runtime**: Production mode serves from compiled assets

## User Preferences

Preferred communication style: Simple, everyday language.
Preferred aesthetic: Synthwave/cyberpunk CRT monitor vibes with cute elements - turquoise/cyan neon colors, retro grid patterns, glitch effects, and holographic styling.
Preferred layout: Chat interface as main central feature with large conversation space.

## Recent Changes

June 24, 2025:
- ✓ Fixed CSS import order issue for Google Fonts
- ✓ Implemented Pond principles core mechanics throughout the application
- ✓ Added filing intent system (seed, preserve, ripple-downstream, bless, archive, compost, shimmer-unfiled, forget-me-not)
- ✓ Added growth stage tracking (pre-seed, bud, bloom, drift, trace)
- ✓ Enhanced joule tracking dashboard with care-force visualization
- ✓ Added shimmer animations for recent items and blessed content
- ✓ Created Pond wisdom component for ecosystem health monitoring
- ✓ Integrated care-based error messages and ethical UI enhancements
- ✓ Transformed ProductiveSpace into a living archive pondspace
- ✓ Added interactive Pond Chat interface with care-based messaging
- ✓ Implemented real-time dialogue system with contextual pond responses
- ✓ Enhanced ecosystem with message joule tracking and wisdom sharing
- ✓ Transformed UI with synthwave/cyberpunk CRT aesthetic
- ✓ Added neon glow effects, scan lines, retro grid patterns, and holographic styling
- ✓ Implemented glitch text effects and cyber borders throughout interface
- ✓ Updated typography with JetBrains Mono and Orbitron fonts for retro-tech feel
- ✓ Redesigned chat interface as centered 90s retro monitor with CRT effects
- ✓ Added authentic terminal-style messaging with scan lines and phosphor glow
- ✓ Implemented fullscreen overlay copilot experience with retro styling
- ✓ Migrated from in-memory storage to PostgreSQL database with Neon backend
- ✓ Implemented DatabaseStorage class replacing MemStorage for persistent data
- ✓ Successfully pushed database schema and created all required tables
- ✓ Created digital library with book visualization and 3D bookshelf display
- ✓ Added file upload functionality with smart categorization
- ✓ Fixed chat interface to be static and always visible with input field
- ✓ Integrated temporal attunement system for ethically-filtered news insights
- ✓ Enhanced Jewel AI with world-awareness and current events integration
- ✓ Redesigned layout with chat as main central feature in large left column
- ✓ Transformed color scheme from green to beautiful turquoise/cyan glow
- ✓ Increased chat space to 500px height for better conversation experience
- ✓ Added contextual quick-action buttons for common pond interactions
- ✓ Enhanced Jewel responses for goals, joules, and pond metaphor queries
- ✓ Implemented automated filing system where Jewel analyzes and files items
- ✓ Added intelligent content analysis for filing intent and growth stage assignment
- ✓ Created filing response system with ecosystem harmony messaging
- ✓ Successfully integrated seedsite project files with automatic seed classification
- ✓ Enhanced filing system with special handling for different file types and content patterns

## Changelog

June 24, 2025: 
- Initial setup and Pond principles integration complete