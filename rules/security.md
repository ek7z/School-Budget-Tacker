# Security Rules

## Security Priority

Security is non-negotiable.
Always prefer a safe implementation over a faster but weak implementation.

## Input Validation

- Validate all incoming request data
- Never trust client-provided totals, IDs, or computed values
- Sanitize and normalize inputs where needed
- Reject malformed or unexpected payloads

## Authentication

- Hash passwords with bcrypt
- Never store plaintext passwords
- Use JWT securely
- Set token expiration
- Protect private routes with auth middleware

## Authorization

- Check user role/permission on protected actions if roles exist
- Do not allow unauthorized create/update/delete actions
- Never rely only on hidden frontend buttons for access control

## Secrets

- Store secrets in environment variables
- Never hardcode secrets in source files
- Never commit `.env` files
- Keep `.env.example` safe and non-sensitive

## Database Safety

- Use parameterized queries through Knex
- Avoid raw SQL unless truly needed
- Prevent dangerous mass updates/deletes
- Use transactions for related writes

## Error Exposure

- Do not leak stack traces or internal SQL errors to users
- Return safe error messages
- Keep detailed errors in server logs only

## Logging Safety

- Never log passwords
- Never log raw auth tokens
- Never log secrets or private keys
- Be careful with personally identifiable information

## Rate Limiting / Abuse

If auth or public endpoints are exposed:

- consider rate limiting for login and sensitive endpoints
- prevent brute force patterns where practical

## File/Export Safety

If export/import is added:

- validate file type
- validate file size
- never trust uploaded file names blindly
- handle generated exports safely

## Frontend Security Notes

- do not store sensitive secrets in frontend
- do not trust frontend validation as final validation
- do not expose privileged logic in client code

## Secure Default Rule

If unsure between two implementations, choose the more secure one.
