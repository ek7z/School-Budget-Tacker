# Tech Stack Rules

## Required Stack
Use the following stack unless explicitly changed:

### Frontend
- React
- React Router
- Tailwind CSS
- Axios
- Zustand
- React Hook Form
- Zod
- Lucide React
- date-fns

### Backend
- Node.js
- Express.js
- MySQL
- Knex.js
- JWT
- bcrypt
- Morgan

### Testing
- Jest
- Supertest

## General Stack Rules
- Keep the stack lightweight and practical.
- Do not introduce new libraries unless necessary.
- Prefer libraries already approved in this file.
- Use consistent folder structure and naming.
- Use environment variables for config and secrets.
- Keep frontend and backend separated cleanly.

## Architecture Direction
- frontend handles UI, form interaction, state, and API integration
- backend handles business logic, validation, auth, and database writes
- database is the source of truth
- do not rely on frontend-only validation for critical rules

## API Style
- Use REST-style routes
- Return consistent JSON responses
- Use clear success/error structure
- Keep route/controller/service responsibilities clear

## Data Handling
- Budget-related values must be validated and normalized before saving
- Avoid fragile floating logic where possible
- Be consistent in numeric parsing and formatting