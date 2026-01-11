# Poker Royale ♠️♥️♣️♦️

A modern, full-stack, real-time poker platform built with absolute performance and developer experience in mind. Powered by Bun, Turborepo, and ElysiaJS.

## 🚀 Tech Stack

- **Runtime**: [Bun](https://bun.sh)
- **Monorepo**: [Turborepo](https://turbo.build)
- **Backend API**: [ElysiaJS](https://elysiajs.com)
- **WebSocket**: Bun Native WebSockets
- **Database**: PostgreSQL with [Drizzle ORM](https://orm.drizzle.team)
- **Frontend**: React + Vite
- **Styling**: Tailwind CSS v4
- **Language**: TypeScript

## 📂 Project Structure

### Apps
- **`user-frontend`**: The main player interface where users can join tables and play.
- **`admin-frontend`**: Admin dashboard for creating tables and managing the system.
- **`api-backend`**: REST API using Elysia for auth and game state retrieval.
- **`ws-backend`**: WebSocket server handling real-time game events and moves.

### Packages
- **`@poker/db`**: Database schema and Drizzle configuration.
- **`@poker/engine`**: Core poker game logic (hand evaluation, betting rounds).
- **`@poker/types`**: Shared TypeScript definitions.
- **`@poker/ui`**: Shared React UI components.

## 🛠️ Getting Started

### Prerequisites
- [Bun](https://bun.sh) (v1.0+)
- PostgreSQL installed and running

### Installation

```bash
# Clone the repository
git clone https://github.com/ankur0704/poker.git
cd poker

# Install dependencies
bun install
```

### Environment Setup

1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```
2. Update `.env` with your database credentials:
   ```env
   DATABASE_URL=postgres://postgres:password@localhost:5432/poker
   JWT_SECRET=your-secure-secret
   ```

### Database Setup

Initialize the database schema and seed initial data:

```bash
# Push schema to database
cd packages/db
bun run push

# Seed default data
bun run seed
```

### Running Development

Start all services (API, WS, Client, Admin) simultaneously:

```bash
# From root directory
bun run dev
```

- **User Frontend**: http://localhost:5173
- **Admin Frontend**: http://localhost:5174
- **API Backend**: http://localhost:3001
- **WS Backend**: http://localhost:3002

## 🧪 Development Notes

- **Authentication**: Uses JWT. 
- **Game Engine**: Pure TypeScript implementation located in `packages/poker-engine`.
