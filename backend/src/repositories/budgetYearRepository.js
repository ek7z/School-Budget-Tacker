export async function listBudgetYears(db, filters = {}) {
  const query = db('budget_years')
    .select(
      'id',
      'school_name',
      'school_year',
      'avg_gain_per_capita',
      'total_enrollment',
      'months_count',
      'total_budget',
      'status',
      'created_at',
      'updated_at'
    );

  if (filters.search) {
    const searchTerm = `%${filters.search}%`;
    query.where((builder) => {
      builder
        .where('school_name', 'like', searchTerm)
        .orWhere('school_year', 'like', searchTerm)
        .orWhere('status', 'like', searchTerm);
    });
  }

  if (filters.status) {
    query.where({ status: filters.status });
  }

  const sortMap = {
    updated_asc: ['updated_at', 'asc'],
    updated_desc: ['updated_at', 'desc'],
    created_asc: ['created_at', 'asc'],
    created_desc: ['created_at', 'desc'],
    school_year_asc: ['school_year', 'asc'],
    school_year_desc: ['school_year', 'desc'],
    budget_asc: ['total_budget', 'asc'],
    budget_desc: ['total_budget', 'desc']
  };
  const [sortColumn, sortDirection] = sortMap[filters.sort] || sortMap.updated_desc;

  return query.orderBy(sortColumn, sortDirection).orderBy('id', 'desc');
}

export async function findBudgetYearBySchoolYear(db, schoolYear, excludeId) {
  const query = db('budget_years').where({ school_year: schoolYear });

  if (excludeId) {
    query.whereNot({ id: excludeId });
  }

  return query.first();
}

export async function findBudgetYearById(db, id) {
  const budgetYear = await db('budget_years').where({ id }).first();
  if (!budgetYear) return null;

  const categories = await db('budget_categories')
    .where({ budget_year_id: id })
    .orderBy('sort_order', 'asc');

  for (const category of categories) {
    const items = await db('budget_items')
      .where({ budget_category_id: category.id })
      .orderBy('id', 'asc');

    for (const item of items) {
      item.month_allocations = await db('budget_item_months')
        .where({ budget_item_id: item.id })
        .orderBy('month_order', 'asc');
    }

    category.items = items;
  }

  return { ...budgetYear, categories };
}

export async function createBudgetYear(db, payload) {
  return db.transaction(async (trx) => {
    const [budgetYearId] = await trx('budget_years').insert({
      school_name: payload.school_name,
      school_year: payload.school_year,
      avg_gain_per_capita: payload.avg_gain_per_capita,
      total_enrollment: payload.total_enrollment,
      months_count: payload.months_count,
      total_budget: payload.total_budget,
      prepared_by_name: payload.prepared_by_name,
      recommending_approval_name: payload.recommending_approval_name,
      approved_by_name: payload.approved_by_name,
      notes: payload.notes,
      status: payload.status
    });

    await insertBudgetDetails(trx, budgetYearId, payload.categories);

    return findBudgetYearById(trx, budgetYearId);
  });
}

export async function updateBudgetYear(db, id, payload) {
  return db.transaction(async (trx) => {
    await trx('budget_years').where({ id }).update({
      school_name: payload.school_name,
      school_year: payload.school_year,
      avg_gain_per_capita: payload.avg_gain_per_capita,
      total_enrollment: payload.total_enrollment,
      months_count: payload.months_count,
      total_budget: payload.total_budget,
      prepared_by_name: payload.prepared_by_name,
      recommending_approval_name: payload.recommending_approval_name,
      approved_by_name: payload.approved_by_name,
      notes: payload.notes,
      status: payload.status,
      updated_at: trx.fn.now()
    });

    await trx('budget_categories').where({ budget_year_id: id }).delete();
    await insertBudgetDetails(trx, id, payload.categories);

    return findBudgetYearById(trx, id);
  });
}

export async function updateBudgetYearStatus(db, id, status) {
  await db('budget_years').where({ id }).update({
    status,
    updated_at: db.fn.now()
  });

  return findBudgetYearById(db, id);
}

export async function deleteBudgetYear(db, id) {
  return db('budget_years').where({ id }).delete();
}

async function insertBudgetDetails(trx, budgetYearId, categories) {
  for (const category of categories) {
    const [categoryId] = await trx('budget_categories').insert({
      budget_year_id: budgetYearId,
      name: category.name,
      percentage: category.percentage,
      allocated_amount: category.allocated_amount,
      sort_order: category.sort_order
    });

    for (const item of category.items) {
      const [itemId] = await trx('budget_items').insert({
        budget_category_id: categoryId,
        item_name: item.item_name,
        annual_amount: item.annual_amount,
        notes: item.notes
      });

      await trx('budget_item_months').insert(
        item.month_allocations.map((allocation) => ({
          budget_item_id: itemId,
          month_name: allocation.month_name,
          month_order: allocation.month_order,
          amount: allocation.amount
        }))
      );
    }
  }
}
