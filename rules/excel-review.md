# Excel Review

Source file:

- `1 SCHOOL CANTEEN ANNUAL BUDGET PREPARATION - 2026-2027.xlsx`

## Workbook Structure

The workbook has two sheets:

- `Canteen Fund Annual Budget`
- `Canteen Fund Annual Budget (2)`

The system should model the second sheet as the richer target structure because it includes monthly columns:

- `JUN`
- `JUL`
- `AUG`
- `SEP`
- `OCT`
- `NOV`
- `DEC`
- `JAN`
- `FEB`
- `MAR`

## Core Formula

The workbook computes:

```text
total_budget = average_gain_per_capita * total_enrollment * months_count
```

Example:

```text
15.00 * 938 * 10 = 140,700.00
```

## Category Allocation

The workbook uses these category percentages:

- Feeding Fund: 35%
- Clinic Fund: 5%
- School Operation: 25%
- Faculty & Student Development Fund: 15%
- Home Economics Fund: 10%
- Revolving Funds: 10%

Total category percentage should equal 100%.

## Validation Finding

The first sheet has a visible inconsistency:

- Faculty & Student Devt Fund allocated amount: `21,105`
- Listed item total: `21,605`
- Difference: `500`

The system must catch this type of issue through backend validation and clear frontend warnings.

## Data Model Implication

Use separate records for:

- budget year header
- categories
- category line items
- monthly item allocations

Do not store spreadsheet rows as a flat table because the workbook has category headers, item rows, totals, and signatures mixed together.
