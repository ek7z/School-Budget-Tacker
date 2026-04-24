import { db } from '../config/db.js';
import {
  createItem,
  deleteItem,
  findCategoryWithBudget,
  findItemWithCategory,
  listItemsByBudgetYear,
  replaceMonthlyAllocationsForBudgetYear,
  updateItem
} from '../repositories/budgetItemRepository.js';
import { findBudgetYearById } from '../repositories/budgetYearRepository.js';
import { httpError } from '../utils/httpError.js';
import { DEFAULT_MONTHS } from '../utils/budgetMath.js';
import { normalizeBudgetItemPayload } from '../validators/budgetItemValidator.js';

export async function getBudgetItems(budgetYearId) {
  const budgetYear = await findBudgetYearById(db, budgetYearId);
  if (!budgetYear) throw httpError(404, 'Budget year not found');

  return listItemsByBudgetYear(db, budgetYearId);
}

export async function createBudgetItem(categoryId, payload) {
  const category = await findCategoryWithBudget(db, categoryId);
  if (!category) throw httpError(404, 'Budget category not found');

  const validation = normalizeBudgetItemPayload(payload);
  if (validation.errors.length > 0) {
    throw httpError(422, 'Budget item payload is invalid', validation.errors);
  }

  const data = await createItem(db, categoryId, validation.value);
  return { data, warnings: validation.warnings };
}

export async function updateBudgetItem(id, payload) {
  const item = await findItemWithCategory(db, id);
  if (!item) throw httpError(404, 'Budget item not found');

  const validation = normalizeBudgetItemPayload(payload);
  if (validation.errors.length > 0) {
    throw httpError(422, 'Budget item payload is invalid', validation.errors);
  }

  const data = await updateItem(db, id, validation.value);
  return { data, warnings: validation.warnings };
}

export async function deleteBudgetItem(id) {
  const item = await findItemWithCategory(db, id);
  if (!item) throw httpError(404, 'Budget item not found');

  await deleteItem(db, id);
}

export async function distributeBudgetYearMonthlyAllocations(budgetYearId) {
  const budgetYear = await findBudgetYearById(db, budgetYearId);
  if (!budgetYear) throw httpError(404, 'Budget year not found');

  const updatedItemCount = await replaceMonthlyAllocationsForBudgetYear(db, budgetYearId, splitAmountAcrossMonths);
  return {
    updated_item_count: updatedItemCount,
    budget_year: await findBudgetYearById(db, budgetYearId)
  };
}

function splitAmountAcrossMonths(value) {
  const cents = Math.round(Number(value || 0) * 100);
  const base = Math.floor(cents / DEFAULT_MONTHS.length);
  let remainder = cents - base * DEFAULT_MONTHS.length;

  return DEFAULT_MONTHS.map((month) => {
    const extra = remainder > 0 ? 1 : 0;
    remainder -= extra;

    return {
      month_name: month.name,
      month_order: month.order,
      amount: ((base + extra) / 100).toFixed(2)
    };
  });
}
