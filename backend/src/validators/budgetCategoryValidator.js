import { fromCents, toCents } from '../utils/budgetMath.js';

function field(path, message) {
  return { path, message };
}

export function normalizeCategoryPayload(payload, budgetYear, nextSortOrder) {
  const errors = [];
  const name = String(payload.name || '').trim();
  const rawPercentage = Number(payload.percentage);
  const percentage = rawPercentage > 1 ? rawPercentage / 100 : rawPercentage;
  const sortOrder = Number(payload.sort_order || nextSortOrder || 1);

  if (!name) {
    errors.push(field('name', 'Category name is required.'));
  }

  if (!Number.isFinite(rawPercentage) || rawPercentage < 0) {
    errors.push(field('percentage', 'Percentage must be a valid non-negative number.'));
  }

  if (Number.isFinite(percentage) && percentage > 1) {
    errors.push(field('percentage', 'Percentage cannot exceed 100%.'));
  }

  if (!Number.isInteger(sortOrder) || sortOrder <= 0) {
    errors.push(field('sort_order', 'Sort order must be a positive whole number.'));
  }

  const totalBudgetCents = toCents(budgetYear.total_budget);
  const allocatedAmountCents = Math.round((totalBudgetCents * Math.round((percentage || 0) * 10000)) / 10000);

  return {
    errors,
    value: {
      name,
      percentage: Number(percentage || 0).toFixed(4),
      allocated_amount: fromCents(allocatedAmountCents),
      sort_order: sortOrder
    }
  };
}
