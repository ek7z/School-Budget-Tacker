import {
  DEFAULT_MONTHS,
  computeAllocatedAmountCents,
  computeTotalBudgetCents,
  fromCents,
  sumCents,
  toBasisPoints,
  toCents
} from '../utils/budgetMath.js';

function isBlank(value) {
  return value === null || value === undefined || String(value).trim() === '';
}

function field(path, message) {
  return { path, message };
}

const ALLOWED_STATUSES = ['draft', 'active', 'closed', 'archived'];
const ALLOWED_SORTS = [
  'updated_asc',
  'updated_desc',
  'created_asc',
  'created_desc',
  'school_year_asc',
  'school_year_desc',
  'budget_asc',
  'budget_desc'
];

export function normalizeBudgetYearListQuery(query = {}) {
  const errors = [];
  const search = query.search ? String(query.search).trim() : '';
  const status = query.status ? String(query.status).trim().toLowerCase() : '';
  const sort = query.sort ? String(query.sort).trim() : 'updated_desc';

  if (search.length > 100) {
    errors.push(field('search', 'Search keyword must be 100 characters or fewer.'));
  }

  if (status && !ALLOWED_STATUSES.includes(status)) {
    errors.push(field('status', 'Status filter is invalid.'));
  }

  if (!ALLOWED_SORTS.includes(sort)) {
    errors.push(field('sort', 'Sort option is invalid.'));
  }

  return {
    errors,
    value: {
      search,
      status,
      sort
    }
  };
}

export function normalizeBudgetYearStatusPayload(payload = {}) {
  const errors = [];
  const status = payload.status ? String(payload.status).trim().toLowerCase() : '';

  if (!ALLOWED_STATUSES.includes(status)) {
    errors.push(field('status', 'Status must be draft, active, closed, or archived.'));
  }

  return {
    errors,
    value: { status }
  };
}

export function normalizeBudgetYearPayload(payload) {
  const errors = [];
  const warnings = [];

  if (isBlank(payload.school_name)) errors.push(field('school_name', 'School name is required.'));
  if (isBlank(payload.school_year)) errors.push(field('school_year', 'School year is required.'));

  const totalBudgetCents = computeTotalBudgetCents(
    payload.avg_gain_per_capita,
    payload.total_enrollment,
    payload.months_count
  );

  if (toCents(payload.avg_gain_per_capita) === null || toCents(payload.avg_gain_per_capita) < 0) {
    errors.push(field('avg_gain_per_capita', 'Average gain per capita must be a valid non-negative amount.'));
  }

  if (!Number.isInteger(Number(payload.total_enrollment)) || Number(payload.total_enrollment) <= 0) {
    errors.push(field('total_enrollment', 'Total enrollment must be a positive whole number.'));
  }

  if (!Number.isInteger(Number(payload.months_count)) || Number(payload.months_count) <= 0) {
    errors.push(field('months_count', 'Months count must be a positive whole number.'));
  }

  const categories = Array.isArray(payload.categories) ? payload.categories : [];
  if (categories.length === 0) {
    errors.push(field('categories', 'At least one category is required.'));
  }

  const normalizedCategories = [];
  let percentageTotalBasisPoints = 0;

  categories.forEach((category, categoryIndex) => {
    const categoryPath = `categories.${categoryIndex}`;
    const percentageBasisPoints = toBasisPoints(category.percentage);
    const allocatedAmountCents = totalBudgetCents === null
      ? null
      : computeAllocatedAmountCents(totalBudgetCents, category.percentage);
    const items = Array.isArray(category.items) ? category.items : [];

    if (isBlank(category.name)) errors.push(field(`${categoryPath}.name`, 'Category name is required.'));
    if (percentageBasisPoints === null || percentageBasisPoints < 0) {
      errors.push(field(`${categoryPath}.percentage`, 'Category percentage must be a valid non-negative number.'));
    } else {
      percentageTotalBasisPoints += percentageBasisPoints;
    }

    if (items.length === 0) {
      errors.push(field(`${categoryPath}.items`, 'Each category must have at least one item.'));
    }

    const normalizedItems = [];
    let itemTotalCents = 0;

    items.forEach((item, itemIndex) => {
      const itemPath = `${categoryPath}.items.${itemIndex}`;
      const annualAmountCents = toCents(item.annual_amount);
      const allocations = Array.isArray(item.month_allocations) ? item.month_allocations : [];

      if (isBlank(item.item_name)) errors.push(field(`${itemPath}.item_name`, 'Item name is required.'));
      if (annualAmountCents === null || annualAmountCents < 0) {
        errors.push(field(`${itemPath}.annual_amount`, 'Annual amount must be a valid non-negative amount.'));
      } else {
        itemTotalCents += annualAmountCents;
      }

      const normalizedAllocations = DEFAULT_MONTHS.map((month) => {
        const incoming = allocations.find((allocation) => Number(allocation.month_order) === month.order);
        const amount = incoming?.amount ?? 0;
        const amountCents = toCents(amount);

        if (amountCents === null || amountCents < 0) {
          errors.push(field(`${itemPath}.month_allocations.${month.order}`, `${month.shortName} must be a valid non-negative amount.`));
        }

        return {
          month_name: month.name,
          month_order: month.order,
          amount: fromCents(amountCents ?? 0)
        };
      });

      const monthlyTotalCents = sumCents(normalizedAllocations.map((allocation) => allocation.amount));
      if (annualAmountCents !== null && monthlyTotalCents !== annualAmountCents) {
        warnings.push(field(
          `${itemPath}.month_allocations`,
          `Monthly total ${fromCents(monthlyTotalCents)} does not match annual amount ${fromCents(annualAmountCents)}.`
        ));
      }

      normalizedItems.push({
        item_name: String(item.item_name || '').trim(),
        annual_amount: fromCents(annualAmountCents ?? 0),
        notes: item.notes ? String(item.notes).trim() : null,
        month_allocations: normalizedAllocations
      });
    });

    if (allocatedAmountCents !== null && itemTotalCents !== allocatedAmountCents) {
      warnings.push(field(
        `${categoryPath}.items`,
        `Item total ${fromCents(itemTotalCents)} does not match allocated amount ${fromCents(allocatedAmountCents)}.`
      ));
    }

    normalizedCategories.push({
      name: String(category.name || '').trim(),
      percentage: (Number(category.percentage || 0)).toFixed(4),
      allocated_amount: fromCents(allocatedAmountCents ?? 0),
      sort_order: Number(category.sort_order ?? categoryIndex + 1),
      items: normalizedItems
    });
  });

  if (categories.length > 0 && percentageTotalBasisPoints !== 10000) {
    errors.push(field('categories', 'Total category percentage must equal 100%.'));
  }

  return {
    errors,
    warnings,
    value: {
      school_name: String(payload.school_name || '').trim(),
      school_year: String(payload.school_year || '').trim(),
      avg_gain_per_capita: fromCents(toCents(payload.avg_gain_per_capita) ?? 0),
      total_enrollment: Number(payload.total_enrollment || 0),
      months_count: Number(payload.months_count || DEFAULT_MONTHS.length),
      total_budget: fromCents(totalBudgetCents ?? 0),
      prepared_by_name: payload.prepared_by_name ? String(payload.prepared_by_name).trim() : null,
      recommending_approval_name: payload.recommending_approval_name ? String(payload.recommending_approval_name).trim() : null,
      approved_by_name: payload.approved_by_name ? String(payload.approved_by_name).trim() : null,
      notes: payload.notes ? String(payload.notes).trim() : null,
      status: ALLOWED_STATUSES.includes(String(payload.status || '').toLowerCase())
        ? String(payload.status).toLowerCase()
        : 'draft',
      categories: normalizedCategories
    }
  };
}
