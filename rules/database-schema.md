# Database Schema
## School Canteen Annual Budget Preparation System

## 1. Overview
This schema supports annual school canteen budget preparation records.

The structure is centered on:
- users
- budget years
- budget categories
- budget items
- budget item monthly allocations

## 2. Main Tables

---

## users
Stores system users for authentication.

### Fields
- id
- name
- email
- password_hash
- role
- created_at
- updated_at

### Notes
- email must be unique
- password must be stored as hashed value
- role can start simple, e.g. admin

---

## budget_years
Stores one annual budget preparation record for a school year.

### Fields
- id
- school_name
- school_year
- avg_gain_per_capita
- total_enrollment
- months_count
- total_budget
- prepared_by_name
- recommending_approval_name
- approved_by_name
- notes
- status
- created_by_user_id
- created_at
- updated_at

### Notes
- one record represents one school year budget preparation
- total_budget can be computed from input values
- status can start with draft/finalized if needed later

---

## budget_categories
Stores budget categories under a budget year.

### Fields
- id
- budget_year_id
- name
- percentage
- allocated_amount
- sort_order
- created_at
- updated_at

### Notes
- each category belongs to one budget year
- percentage may be nullable if not required for all flows
- allocated_amount may be computed from total_budget and percentage

---

## budget_items
Stores budget line items under a category.

### Fields
- id
- budget_category_id
- item_name
- annual_amount
- notes
- created_at
- updated_at

### Notes
- each item belongs to one category
- annual_amount should be validated carefully

---

## budget_item_months
Stores monthly allocation values per item.

### Fields
- id
- budget_item_id
- month_name
- month_order
- amount
- created_at
- updated_at

### Notes
- each item can have one record per month
- month_order helps sorting
- amount must be numeric and non-negative

## 3. Relationships

### users -> budget_years
- one user can create many budget_years
- budget_years.created_by_user_id references users.id

### budget_years -> budget_categories
- one budget_year has many budget_categories
- budget_categories.budget_year_id references budget_years.id

### budget_categories -> budget_items
- one budget_category has many budget_items
- budget_items.budget_category_id references budget_categories.id

### budget_items -> budget_item_months
- one budget_item has many month allocation records
- budget_item_months.budget_item_id references budget_items.id

## 4. Recommended Default Month Mapping

- June = 1
- July = 2
- August = 3
- September = 4
- October = 5
- November = 6
- December = 7
- January = 8
- February = 9
- March = 10

## 5. Important Validation Rules

### budget_years
- school_name is required
- school_year is required
- avg_gain_per_capita must be numeric
- total_enrollment must be numeric/integer
- months_count must be numeric/integer
- total_budget must match backend computation logic

### budget_categories
- budget_year_id must exist
- name is required
- percentage must be numeric if used
- allocated_amount must be numeric
- sort_order must be numeric if present

### budget_items
- budget_category_id must exist
- item_name is required
- annual_amount must be numeric and non-negative

### budget_item_months
- budget_item_id must exist
- month_name is required
- month_order is required
- amount must be numeric and non-negative

## 6. Important Integrity Rules
- prevent orphan records
- use foreign keys
- use transactions for multi-step saves
- ensure one item does not have duplicate month records for the same month
- validate that sum of monthly allocations equals item annual amount
- validate that category total does not exceed allocated amount if business rule requires strict enforcement

## 7. Future-Ready Extensions
Possible future tables:
- approvals
- audit_logs
- exports
- school_profiles
- attachments

Do not add them yet unless needed.
