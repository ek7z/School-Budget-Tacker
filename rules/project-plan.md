# Project Plan

## School Canteen Annual Budget Preparation System

## 1. Project Overview

This project is a web-based internal admin system that digitizes the existing Excel-based annual school canteen budget preparation process.

Instead of manually editing spreadsheets, users will be able to:

- create a budget for a school year
- define category allocations
- add budget items under each category
- distribute amounts across months
- automatically compute totals
- validate consistency
- prepare records for print/export later

## 2. Main Objective

Build a practical, maintainable, and accurate budget preparation system for school canteen annual planning.

## 3. Business Problem

The current Excel-based process can be:

- repetitive
- error-prone
- hard to validate
- difficult to maintain across years
- harder to review and update collaboratively

A system solves this by providing:

- structured encoding
- automatic calculations
- validation rules
- cleaner record keeping
- easier annual reuse

## 4. Target Users

### Primary Users

- Canteen Manager
- School Admin
- Budget Encoder

### Secondary Users

- Principal
- Reviewer / Approver

## 5. Core Features

### 5.1 Authentication

- login
- protected admin routes
- logout

### 5.2 Dashboard

- show total budget summary
- show category allocations
- show remaining/unallocated values
- quick access to active school year budgets

### 5.3 Budget Year Management

- create school year record
- input school name
- input school year
- input average gain per capita
- input total enrollment
- input months count
- auto-compute total budget

### 5.4 Budget Category Management

Predefined or manageable categories such as:

- Feeding Fund
- Clinic Fund
- School Operation
- Faculty & Student Development Fund
- Home Economics Fund
- Revolving Funds

Actions:

- add category
- edit category
- set percentage
- compute allocated amount
- order categories

### 5.5 Budget Item Management

For each category:

- add item
- edit item
- delete item
- set annual amount
- optional notes

### 5.6 Monthly Allocation

For each item:

- encode monthly values from June to March
- auto-total monthly values
- compare total vs annual amount
- warn on mismatch

### 5.7 Validation Rules

- required fields must be filled
- monthly total must match item annual amount
- category total must not exceed allocated amount
- total category allocations must stay valid
- invalid records must not be saved silently

### 5.8 Reports / Export

Initial target:

- summary page
- printable layout

Future target:

- export to Excel
- export to PDF

## 6. Formula Direction

Typical formula:

- total_budget = avg_gain_per_capita * total_enrollment * months_count

Additional logic:

- allocated_amount = total_budget \* percentage
- item_month_total = sum(monthly allocations)
- category_item_total = sum(all annual item amounts in category)

## 7. Default Months

The system should support the school-year budget months:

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

## 8. Initial Scope

### Included in MVP

- auth-ready structure
- school year budget creation
- category management
- item management
- monthly allocation
- validation
- dashboard summary
- clean admin UI

### Excluded in MVP

- advanced approval workflows
- notifications
- audit trail
- multi-school enterprise support
- complex reporting
- file import
- role matrix complexity beyond basic admin auth

## 9. Non-Functional Goals

- clean architecture
- secure backend
- readable frontend
- maintainable database
- practical encoding experience
- strong validation
- future-ready export support

## 10. Tech Stack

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

## 11. Proposed Development Phases

### Phase 1 - Foundation

- project setup
- frontend setup
- backend setup
- database setup
- auth-ready architecture
- migration system
- base layout

### Phase 2 - Budget Core

- budget year CRUD
- category CRUD
- item CRUD
- monthly allocations
- backend validation rules

### Phase 3 - Summary and UX Improvements

- totals dashboard
- cleaner tables
- summary page
- print-friendly layout

### Phase 4 - Export

- Excel export
- PDF export

## 12. Success Criteria

The project is successful if users can:

- create a school year budget
- organize categories and items
- encode monthly values correctly
- see automatic totals
- prevent common budget mistakes
- review the entire budget in a structured interface
