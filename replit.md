# SFL Manager - Australian Football League Management Simulation

## Overview

SFL Manager is a comprehensive Australian Football League (AFL) management simulation game built as a modern single-page application. The project combines a React TypeScript frontend with an Express.js backend, featuring a PostgreSQL database managed through Drizzle ORM. The application allows users to create and manage AFL teams, simulate seasons, track player statistics, and compete in a 12-team league with a 22-round fixture system.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Library**: Shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom gradient themes and CSS variables
- **State Management**: TanStack Query (React Query) for server state with custom hooks
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation schemas

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with structured route handlers
- **Middleware**: Custom logging, JSON parsing, and error handling
- **Development**: Hot reload with Vite integration in development mode

### Database Design
- **Database**: PostgreSQL with Drizzle ORM for type-safe queries
- **Schema**: Comprehensive AFL management structure including:
  - Users and authentication
  - Teams with location, nickname, colors, and mascots
  - Players with detailed AFL-specific attributes (pace, defending, marking, kicking, etc.)
  - Seasons and fixtures with 22-round double round-robin format
  - Ladder positions and statistics tracking
  - Game state management for save/load functionality

### Game Engine Features
- **Player Generation**: Sophisticated player creation with position-specific attributes
- **Match Simulation**: Complete match engine with realistic AFL scoring and statistics
- **Fixture Generation**: Automated 22-round season fixture creation using circle method
- **Ladder System**: AFL-style ladder with percentage calculations and position tracking
- **Calendar Interface**: FIFA Manager-inspired calendar for season progression

### Component Architecture
- **Modular Design**: Reusable UI components for teams, players, fixtures, and statistics
- **Mobile Responsive**: Dual interface system with mobile-optimized navigation
- **Progressive Enhancement**: Desktop sidebar with mobile bottom navigation
- **Form Validation**: Comprehensive form handling with real-time validation

### Data Flow Patterns
- **Server State**: Centralized through React Query with automatic caching
- **Local State**: React hooks for UI state management
- **Shared Types**: TypeScript interfaces shared between frontend and backend
- **Error Handling**: Structured error responses with toast notifications

## External Dependencies

### Core Framework Dependencies
- **React Ecosystem**: React 18, React DOM, React Hook Form
- **Build Tools**: Vite with TypeScript support and React plugin
- **UI Framework**: Radix UI primitives with Shadcn/ui component library

### Backend Dependencies
- **Server**: Express.js with TypeScript support
- **Database**: Drizzle ORM with PostgreSQL dialect (@neondatabase/serverless)
- **Validation**: Zod schemas with Drizzle-Zod integration

### Development Tools
- **Styling**: Tailwind CSS with PostCSS and Autoprefixer
- **Icons**: Lucide React icon library
- **Utilities**: Class Variance Authority, clsx, date-fns for formatting

### Database Provider
- **Hosting**: Configured for Neon Database (serverless PostgreSQL)
- **Migrations**: Drizzle Kit for schema management and migrations
- **Connection**: Environment-based database URL configuration

### Build and Deployment
- **Production Build**: Vite for frontend, esbuild for backend bundling
- **Static Assets**: Vite-optimized asset handling and bundling
- **Environment**: Development/production environment detection