# PharmaCare Management System

## Overview

PharmaCare is a comprehensive pharmacy management system built as a full-stack web application. The system streamlines pharmacy operations through inventory management, prescription handling, patient records, invoice generation, and analytics reporting. It features a modern React frontend with a Node.js/Express backend, utilizing PostgreSQL for data persistence and Replit's authentication system for user management.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side application uses React with TypeScript, implementing a single-page application (SPA) pattern with client-side routing via Wouter. The UI is built using shadcn/ui components with Radix UI primitives, styled using Tailwind CSS with a custom pharmacy-themed design system. State management is handled through TanStack Query for server state and React hooks for local state. The application features a responsive design with a sidebar navigation layout and supports both light and dark themes.

### Backend Architecture
The server follows a REST API architecture built on Express.js with TypeScript. It implements a layered structure separating routes, storage operations, and database access. The backend handles authentication through Replit's OpenID Connect integration with session-based user management. API endpoints are organized around business domains (medications, patients, prescriptions, invoices) with comprehensive error handling and request logging middleware.

### Database Design
The system uses PostgreSQL as the primary database with Drizzle ORM for type-safe database operations. The schema includes user management, medication inventory, patient records, prescription tracking, and invoice generation tables. Session storage is handled through a dedicated sessions table with automatic cleanup. The database supports enums for status tracking (prescription status, invoice status, user roles) and includes proper indexing for performance optimization.

### Authentication and Authorization
User authentication is managed through Replit's OAuth 2.0 / OpenID Connect integration, providing secure login without password management. Sessions are stored in PostgreSQL with configurable TTL and automatic cleanup. The system supports role-based access control with admin, pharmacist, and staff roles. Protected routes require authentication middleware, and user context is maintained throughout the application lifecycle.

## External Dependencies

### Core Framework Dependencies
- **React 18**: Frontend framework with modern hooks and concurrent features
- **Express.js**: Backend web server framework with middleware support
- **TypeScript**: Type safety across the entire application stack
- **Vite**: Frontend build tool with hot module replacement for development

### Database and ORM
- **PostgreSQL**: Primary database via Neon serverless
- **Drizzle ORM**: Type-safe database operations with migration support
- **@neondatabase/serverless**: Serverless PostgreSQL connection handling

### UI and Styling
- **shadcn/ui**: High-quality accessible component library
- **Radix UI**: Headless component primitives for complex interactions
- **Tailwind CSS**: Utility-first CSS framework with custom design tokens
- **Lucide React**: Consistent icon library throughout the application

### State Management and Data Fetching
- **TanStack Query**: Server state management with caching and synchronization
- **React Hook Form**: Performant form handling with validation
- **Zod**: Runtime type validation and schema generation

### Authentication and Session Management
- **Replit Auth**: OpenID Connect integration for user authentication
- **connect-pg-simple**: PostgreSQL-backed session storage
- **Passport.js**: Authentication middleware for Express

### Development and Build Tools
- **ESBuild**: Fast JavaScript bundler for production builds
- **PostCSS**: CSS processing with Tailwind CSS integration
- **tsx**: TypeScript execution for development server