# Migration and Database Rules

## Migration Rule

All database schema changes must go through migrations.
Do not manually edit the database structure outside migration files.

## Database Direction

Use MySQL with Knex migrations.

## Schema Priorities

The schema must support:

- school year budget records
- categories per budget year
- items per category
- monthly allocations per item
- optional users/auth
- future export/report support

## Naming Rules

- Use clear table names
- Use snake_case for tables and columns
- Keep naming consistent
- Prefer singular/plural convention consistently across the whole project

Recommended example:

- users
- budget_years
- budget_categories
- budget_items
- budget_item_months

## Column Rules

- use primary key id
- use foreign keys where relationships exist
- use timestamps where useful
- set nullability intentionally
- do not leave important constraints vague

## Integrity Rules

- foreign keys must reflect real relationships
- deletes/updates must be designed carefully
- avoid orphan records
- use cascading rules only when appropriate

## Money/Numeric Rules

- use appropriate numeric/decimal types for money values
- avoid careless float use for budget amounts
- keep numeric precision consistent

## Migration Style

Each migration should:

- have one clear purpose
- be reversible when possible
- avoid mixing unrelated schema changes
- include indexes where useful
- include foreign keys where needed

## Seed Rules

- keep seeds separate from migrations
- use seeds only for initial/test/dev data
- do not hide required production data inside random seeds

## Multi-step Save Logic

For related inserts/updates such as:

- budget year
- categories
- items
- monthly allocations

use database transactions to prevent partial saves.

## Example Data Model Direction

### budget_years

Stores overall school year budget info

Possible fields:

- id
- school_name
- school_year
- avg_gain_per_capita
- total_enrollment
- months_count
- total_budget
- prepared_by
- recommending_by
- approved_by
- created_at
- updated_at

### budget_categories

Stores budget categories for a given budget year

Possible fields:

- id
- budget_year_id
- name
- percentage
- allocated_amount
- sort_order
- created_at
- updated_at

### budget_items

Stores category line items

Possible fields:

- id
- category_id
- item_name
- annual_amount
- notes
- created_at
- updated_at

### budget_item_months

Stores month allocations for each item

Possible fields:

- id
- budget_item_id
- month_name
- month_order
- amount
- created_at
- updated_at

## Schema Evolution Rule

Before adding new fields/tables:

- explain why they are needed
- check if they fit the domain
- avoid premature complexity
