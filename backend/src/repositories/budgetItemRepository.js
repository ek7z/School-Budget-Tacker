export async function findCategoryWithBudget(db, categoryId) {
  return db('budget_categories as category')
    .join('budget_years as budget', 'budget.id', 'category.budget_year_id')
    .where('category.id', categoryId)
    .select(
      'category.id',
      'category.budget_year_id',
      'category.name',
      'category.allocated_amount',
      'budget.school_year',
      'budget.school_name'
    )
    .first();
}

export async function findItemById(db, id) {
  const item = await db('budget_items').where({ id }).first();
  if (!item) return null;

  item.month_allocations = await listMonthsByItem(db, id);
  return item;
}

export async function findItemWithCategory(db, id) {
  return db('budget_items as item')
    .join('budget_categories as category', 'category.id', 'item.budget_category_id')
    .where('item.id', id)
    .select(
      'item.id',
      'item.budget_category_id',
      'item.item_name',
      'item.annual_amount',
      'item.notes',
      'category.budget_year_id',
      'category.name as category_name'
    )
    .first();
}

export async function listItemsByBudgetYear(db, budgetYearId) {
  const rows = await db('budget_items as item')
    .join('budget_categories as category', 'category.id', 'item.budget_category_id')
    .where('category.budget_year_id', budgetYearId)
    .select(
      'item.id',
      'item.budget_category_id',
      'item.item_name',
      'item.annual_amount',
      'item.notes',
      'item.created_at',
      'item.updated_at',
      'category.name as category_name',
      'category.sort_order as category_sort_order'
    )
    .orderBy('category.sort_order', 'asc')
    .orderBy('item.id', 'asc');

  for (const row of rows) {
    row.month_allocations = await listMonthsByItem(db, row.id);
  }

  return rows;
}

export async function createItem(db, categoryId, payload) {
  return db.transaction(async (trx) => {
    const [id] = await trx('budget_items').insert({
      budget_category_id: categoryId,
      item_name: payload.item_name,
      annual_amount: payload.annual_amount,
      notes: payload.notes
    });

    await trx('budget_item_months').insert(
      payload.month_allocations.map((allocation) => ({
        budget_item_id: id,
        month_name: allocation.month_name,
        month_order: allocation.month_order,
        amount: allocation.amount
      }))
    );

    return findItemById(trx, id);
  });
}

export async function updateItem(db, id, payload) {
  return db.transaction(async (trx) => {
    await trx('budget_items').where({ id }).update({
      item_name: payload.item_name,
      annual_amount: payload.annual_amount,
      notes: payload.notes,
      updated_at: trx.fn.now()
    });

    await trx('budget_item_months').where({ budget_item_id: id }).delete();
    await trx('budget_item_months').insert(
      payload.month_allocations.map((allocation) => ({
        budget_item_id: id,
        month_name: allocation.month_name,
        month_order: allocation.month_order,
        amount: allocation.amount
      }))
    );

    return findItemById(trx, id);
  });
}

export async function replaceMonthlyAllocationsForBudgetYear(db, budgetYearId, allocationBuilder) {
  return db.transaction(async (trx) => {
    const items = await trx('budget_items as item')
      .join('budget_categories as category', 'category.id', 'item.budget_category_id')
      .where('category.budget_year_id', budgetYearId)
      .select('item.id', 'item.annual_amount');

    for (const item of items) {
      await trx('budget_item_months').where({ budget_item_id: item.id }).delete();
      await trx('budget_item_months').insert(
        allocationBuilder(item.annual_amount).map((allocation) => ({
          budget_item_id: item.id,
          month_name: allocation.month_name,
          month_order: allocation.month_order,
          amount: allocation.amount
        }))
      );
    }

    return items.length;
  });
}

export async function deleteItem(db, id) {
  return db('budget_items').where({ id }).delete();
}

async function listMonthsByItem(db, itemId) {
  return db('budget_item_months')
    .where({ budget_item_id: itemId })
    .orderBy('month_order', 'asc');
}
