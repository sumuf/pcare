# PharmaCare Management System

A comprehensive pharmacy management system built with React, Express.js, and PostgreSQL.

## Features
- Inventory management
- Prescription handling
- Patient records
- Invoice generation
- Analytics reporting
- Replit OAuth authentication

## Tech Stack
- **Frontend**: React 18, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Express.js, TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Replit OAuth 2.0

## Setup

1. Clone the repository
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env` and configure your environment variables
4. Build the client: `npm run build`
5. Start the server: `npm start`

## Development

Run in development mode with hot reloading:
```bash
npm run dev
```

## Environment Variables

See `.env.example` for required environment variables.

## Database

The application uses PostgreSQL with Drizzle ORM. Make sure to set up your database and configure the `DATABASE_URL` environment variable.