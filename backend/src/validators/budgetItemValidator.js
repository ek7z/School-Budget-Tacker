import { DEFAULT_MONTHS, fromCents, sumCents, toCents } from '../utils/budgetMath.js';

function field(path, message) {
  return { path, message };
}

export function normalizeBudgetItemPayload(payload = {}) {
  const errors = [];
  const warnings = [];
  const itemName = String(payload.item_name || '').trim();
  const annualAmountCents = toCents(payload.annual_amount);
  const incomingAllocations = Array.isArray(payload.month_allocations) ? payload.month_allocations : [];

  if (!itemName) {
    errors.push(field('item_name', 'Item name is required.'));
  }

  if (annualAmountCents === null || annualAmountCents < 0) {
    errors.push(field('annual_amount', 'Annual amount must be a valid non-negative amount.'));
  }

  const monthAllocations = DEFAULT_MONTHS.map((month) => {
    const incoming = incomingAllocations.find((allocation) => Number(allocation.month_order) === month.order);
    const amountCents = toCents(incoming?.amount ?? 0);

    if (amountCents === null || amountCents < 0) {
      errors.push(field(`month_allocations.${month.order}`, `${month.shortName} must be a valid non-negative amount.`));
    }

    return {
      month_name: month.name,
      month_order: month.order,
      amount: fromCents(amountCents ?? 0)
    };
  });

  const monthlyTotalCents = sumCents(monthAllocations.map((allocation) => allocation.amount));
  if (annualAmountCents !== null && monthlyTotalCents !== annualAmountCents) {
    warnings.push(field(
      'month_allocations',
      `Monthly total ${fromCents(monthlyTotalCents)} does not match annual amount ${fromCents(annualAmountCents)}.`
    ));
  }

  return {
    errors,
    warnings,
    value: {
      item_name: itemName,
      annual_amount: fromCents(annualAmountCents ?? 0),
      notes: payload.notes ? String(payload.notes).trim() : null,
      month_allocations: monthAllocations
    }
  };
}
