# AGENT.md

You are working on a School Canteen Annual Budget Preparation System.

Always read and follow this file first before making any code, architecture, database, UI, API, validation, or refactoring decisions.

## Project Goal
Build a clean, practical, and maintainable budget preparation system that digitizes the existing Excel-based annual school canteen budget process.

The system must help users:
- prepare annual budget records by school year
- manage budget categories and budget items
- allocate monthly values from June to March
- automatically compute totals
- validate budget consistency
- export data later to Excel/PDF if needed

## Main Product Direction
This is a business/internal admin system, not a public marketing website.

Priorities:
1. correctness of computations
2. clean CRUD flows
3. strong validation
4. maintainable structure
5. practical UI
6. secure backend
7. database consistency

## Core Domain Rules
The system must support:
- school year based records
- total canteen fund computation
- category percentage allocation
- item annual amount
- monthly breakdown per item
- totals and validations
- printable/exportable structure

Typical formula:
- total_budget = avg_gain_per_capita * total_enrollment * months_count

Typical months:
- June
- July
- August
- September
- October
- November
- December
- January
- February
- March

## Non-Negotiable Coding Standards
- Do not generate placeholder logic pretending features are complete.
- Do not hardcode business values unless clearly defined as constants/config.
- Do not duplicate validation logic across many files when it can be centralized.
- Do not add unnecessary libraries.
- Do not overengineer.
- Keep naming consistent and readable.
- Prefer simple, explicit, maintainable code over clever code.
- All important computations must be validated on the backend, not frontend only.
- Database changes must go through migrations.
- All user inputs must be validated.
- All money/budget calculations must be treated carefully and consistently.

## Output Style
When making changes:
1. explain what files will be created/updated
2. follow the existing architecture
3. keep code production-friendly
4. avoid fake sample data unless requested
5. keep comments useful and minimal
6. preserve maintainability

## Feature Implementation Rule
When implementing a feature:
1. define database impact
2. define backend API
3. define frontend UI/state flow
4. define validation rules
5. define edge cases
6. keep the solution consistent with the rest of the app

## Always Follow
Always follow:
- AGENT.md
- project stack rules
- frontend rules
- backend rules
- security rules
- migration rules

If there is a conflict:
1. security rules
2. migration/database integrity rules
3. backend validation rules
4. AGENT.md
5. frontend preferences