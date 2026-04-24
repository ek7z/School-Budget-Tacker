export function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

export function money(value) {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP'
  }).format(toNumber(value));
}

export function computeTotalBudget(header) {
  return toNumber(header.avg_gain_per_capita) * toNumber(header.total_enrollment) * toNumber(header.months_count);
}

export function computeCategoryAllocation(totalBudget, percentage) {
  return Math.round(totalBudget * toNumber(percentage) * 100) / 100;
}

export function sumItems(category) {
  return category.items.reduce((total, item) => total + toNumber(item.annual_amount), 0);
}

export function sumMonths(item) {
  return item.month_allocations.reduce((total, allocation) => total + toNumber(allocation.amount), 0);
}

export function buildBudgetPayload(header, categories) {
  return {
    ...header,
    avg_gain_per_capita: toNumber(header.avg_gain_per_capita),
    total_enrollment: toNumber(header.total_enrollment),
    months_count: toNumber(header.months_count),
    categories: categories.map((category, categoryIndex) => ({
      name: category.name,
      percentage: toNumber(category.percentage),
      sort_order: categoryIndex + 1,
      items: category.items.map((item) => ({
        item_name: item.item_name,
        annual_amount: toNumber(item.annual_amount),
        notes: item.notes,
        month_allocations: item.month_allocations.map((allocation) => ({
          month_name: allocation.month_name,
          month_order: allocation.month_order,
          amount: toNumber(allocation.amount)
        }))
      }))
    }))
  };
}

export function normalizeBudgetFromApi(budget) {
  return {
    header: {
      school_name: budget.school_name || '',
      school_year: budget.school_year || '',
      avg_gain_per_capita: toNumber(budget.avg_gain_per_capita),
      total_enrollment: toNumber(budget.total_enrollment),
      months_count: toNumber(budget.months_count),
      prepared_by_name: budget.prepared_by_name || '',
      recommending_approval_name: budget.recommending_approval_name || '',
      approved_by_name: budget.approved_by_name || '',
      notes: budget.notes || '',
      status: budget.status || 'draft'
    },
    categories: (budget.categories || []).map((category) => ({
      name: category.name,
      percentage: toNumber(category.percentage),
      sort_order: category.sort_order,
      items: (category.items || []).map((item) => ({
        item_name: item.item_name,
        annual_amount: toNumber(item.annual_amount),
        notes: item.notes || '',
        month_allocations: (item.month_allocations || []).map((allocation) => ({
          month_name: allocation.month_name,
          month_order: toNumber(allocation.month_order),
          amount: toNumber(allocation.amount)
        }))
      }))
    }))
  };
}
