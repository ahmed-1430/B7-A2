# DevPulse Backend API

DevPulse is a small issue tracking backend built with Express, TypeScript, and PostgreSQL. It has authentication, role based access, and issue CRUD routes.

## Features

- User signup and login
- JWT based protected routes
- Contributor and maintainer roles
- Anyone can view issues
- Contributors can create issues
- Contributors can update their own open issues
- Maintainers can update and delete any issue
- Issue filtering and sorting
- Central error handling

## Tech Stack

- Node.js
- TypeScript
- Express.js
- PostgreSQL
- pg
- bcrypt
- jsonwebtoken

## Setup

Install dependencies:

```bash
npm install
```

Create a `.env` file:

```env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secret_key
NODE_ENV=development
```

Create database tables:

```bash
npm run db:init
```

Run in development:

```bash
npm run dev
```

Build and start:

```bash
npm run build
npm start
```

## API Routes

### Auth

- `POST /api/auth/signup`
- `POST /api/auth/login`

### Issues

- `POST /api/issues`
- `GET /api/issues`
- `GET /api/issues/:id`
- `PATCH /api/issues/:id`
- `DELETE /api/issues/:id`

## Query Options

`GET /api/issues` supports:

- `sort=newest`
- `sort=oldest`
- `status=open`
- `status=in_progress`
- `status=resolved`
- `type=bug`
- `type=feature_request`
- `sortBy=created_at`
- `sortBy=updated_at`
- `sortBy=title`
- `sortBy=status`
- `sortOrder=asc`
- `sortOrder=desc`

## Vercel Deployment

Live link: [https://b7-a2-ivory.vercel.app/](https://b7-a2-ivory.vercel.app/)

Vercel setup:

- Add `DATABASE_URL`, `JWT_SECRET`, and `NODE_ENV` in Vercel environment variables
- Keep `NODE_ENV=production`
- The API entry file is `api/index.ts`
