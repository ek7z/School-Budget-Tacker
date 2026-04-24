export async function findBudgetYearSummary(db, budgetYearId) {
  return db('budget_years').where({ id: budgetYearId }).first();
}

export async function listCategoriesByBudgetYear(db, budgetYearId) {
  return db('budget_categories')
    .where({ budget_year_id: budgetYearId })
    .orderBy('sort_order', 'asc')
    .orderBy('id', 'asc');
}

export async function findCategoryById(db, id) {
  return db('budget_categories').where({ id }).first();
}

export async function sumCategoryPercentageBasisPoints(db, budgetYearId, excludeCategoryId) {
  const rows = await db('budget_categories')
    .where({ budget_year_id: budgetYearId })
    .modify((query) => {
      if (excludeCategoryId) query.whereNot({ id: excludeCategoryId });
    })
    .select('percentage');

  return rows.reduce((total, row) => total + Math.round(Number(row.percentage) * 10000), 0);
}

export async function createCategory(db, payload) {
  const [id] = await db('budget_categories').insert(payload);
  return findCategoryById(db, id);
}

export async function updateCategory(db, id, payload) {
  await db('budget_categories').where({ id }).update({
    ...payload,
    updated_at: db.fn.now()
  });

  return findCategoryById(db, id);
}

export async function deleteCategory(db, id) {
  return db('budget_categories').where({ id }).delete();
}
