# Frontend Rules

## Frontend Goal

Build a clean, practical, responsive admin-style interface for a School Canteen Annual Budget Preparation System.

The UI must feel:

- simple
- clear
- reliable
- form-friendly
- table-friendly
- admin-oriented
- easy to encode and review

## Frontend Stack

- React
- React Router
- Tailwind CSS
- Axios
- Zustand
- React Hook Form
- Zod
- Lucide React
- date-fns

## Frontend Architecture

Use a clean structure such as:

- src/pages
- src/components
- src/features
- src/store
- src/lib
- src/hooks
- src/api
- src/utils

Group code by feature when helpful.

## UI Rules

- Prefer clean admin dashboard patterns
- Use consistent spacing and typography
- Keep forms readable and not cramped
- Keep tables practical and easy to scan
- Use cards only when useful
- Avoid overly decorative UI
- Avoid unnecessary animation
- Prioritize usability over visual effects

## Form Rules

- Use React Hook Form for forms
- Use Zod for schema validation
- Show inline validation messages clearly
- Preserve user inputs when possible
- Avoid confusing form layouts
- Group related inputs logically

## State Management

- Use Zustand for shared app state only when needed
- Keep local state local
- Do not overuse global state
- Server data should be fetched cleanly and updated predictably

## Table Rules

Budget tables are important in this project.

- Make tables readable
- Keep headers sticky if useful
- Align numeric values properly
- Separate annual amount vs monthly values clearly
- Allow smooth encoding/editing experience
- Avoid messy deeply nested table UI unless necessary

## UX Priorities

- fast data entry
- easy editing
- clear totals
- obvious validation errors
- readable monthly breakdown
- easy navigation between school year, category, and item views

## API Integration Rules

- Use centralized Axios instance
- Handle API errors gracefully
- Do not scatter raw fetch logic everywhere
- Normalize response handling

## Frontend Code Quality

- Keep components focused
- Extract reusable UI when actually reused
- Avoid giant page files when possible
- Avoid deeply nested props when a cleaner pattern exists
- Prefer readable JSX over over-abstracted UI code

## Accessibility Basics

- use labels for inputs
- use buttons properly
- keep contrast readable
- ensure forms are keyboard-friendly
