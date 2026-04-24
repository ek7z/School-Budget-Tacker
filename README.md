# School Canteen Budget Tracker

Internal admin system for preparing annual school canteen budgets from the existing Excel workflow.

## Current Scope

- React admin UI for encoding annual budget details
- Category/item/monthly allocation worksheet
- Express API foundation
- Knex/MySQL migrations
- Backend budget calculation and validation helpers

## Setup

```bash
npm.cmd install
copy backend\.env.example backend\.env
```

Update `backend\.env` with your MySQL credentials, then create the database named in `DB_NAME`.

```bash
npm.cmd --workspace backend run migrate
npm.cmd run dev
```

If ports are already in use from a previous dev run:

```bash
npm.cmd run stop:dev
npm.cmd run dev
```

Frontend:

```text
http://localhost:5173
```

Backend:

```text
http://localhost:4000/api/health
```

## Notes

The Excel review is documented in `rules/excel-review.md`. The first workbook sheet contains a category/item total mismatch, so the app keeps validation warnings visible instead of silently accepting inconsistent totals.
