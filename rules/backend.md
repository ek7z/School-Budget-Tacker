# Backend Rules

## Backend Goal

Build a secure, maintainable backend for the School Canteen Annual Budget Preparation System.

The backend is responsible for:

- authentication
- validation
- business logic
- budget calculations
- database integrity
- API responses

## Backend Stack

- Node.js
- Express.js
- MySQL
- Knex.js
- JWT
- bcrypt
- Morgan
- Jest
- Supertest

## Backend Structure

Prefer a clean structure such as:

- src/routes
- src/controllers
- src/services
- src/repositories or src/models
- src/middlewares
- src/validators
- src/utils
- src/config

## Responsibility Rules

- routes define endpoints and middleware
- controllers handle request/response only
- services contain business logic
- repositories/models handle database queries
- validators define request validation
- middleware handles auth, errors, logging, etc.

## API Rules

- Use RESTful naming where practical
- Keep endpoints consistent
- Use proper HTTP status codes
- Return predictable JSON structure

Example response shape:

- success: boolean
- message: string
- data: any
- errors: optional

## Validation Rules

All important validation must happen on the backend.

Validate:

- required fields
- numeric values
- valid school year data
- valid category percentages
- valid item totals
- valid monthly breakdown totals
- ID existence before update/delete
- auth/permission where needed

## Business Logic Rules

Budget logic must not live only in routes/controllers.

Important logic examples:

- compute total budget
- check category allocation
- validate item total vs monthly sum
- validate yearly totals
- protect against invalid edits

## Error Handling

- Use centralized error handling middleware
- Do not expose raw internal errors to clients
- Log useful debugging details on server side
- Return clean user-safe error messages

## Logging

- Use Morgan for HTTP request logging
- Keep logs useful but not noisy
- Never log passwords, tokens, or sensitive secrets

## Auth Rules

If auth is enabled:

- use JWT properly
- hash passwords with bcrypt
- protect private routes
- validate token on secured endpoints
- never trust client role claims blindly

## Database Rules

- All writes must be validated
- Use transactions for multi-step related writes
- Never trust client totals without rechecking
- Prevent inconsistent budget data from being saved

## Testing Rules

Use Jest + Supertest for important backend flows:

- auth
- budget creation
- category creation
- item creation/update
- validation failure cases
- compute endpoints if any
