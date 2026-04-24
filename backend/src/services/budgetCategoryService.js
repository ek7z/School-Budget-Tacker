import { db } from '../config/db.js';
import {
  createCategory,
  deleteCategory,
  findBudgetYearSummary,
  findCategoryById,
  listCategoriesByBudgetYear,
  sumCategoryPercentageBasisPoints,
  updateCategory
} from '../repositories/budgetCategoryRepository.js';
import { httpError } from '../utils/httpError.js';
import { normalizeCategoryPayload } from '../validators/budgetCategoryValidator.js';

export async function getBudgetCategories(budgetYearId) {
  const budgetYear = await findBudgetYearSummary(db, budgetYearId);
  if (!budgetYear) throw httpError(404, 'Budget year not found');

  return listCategoriesByBudgetYear(db, budgetYearId);
}

export async function createBudgetCategory(budgetYearId, payload) {
  const budgetYear = await findBudgetYearSummary(db, budgetYearId);
  if (!budgetYear) throw httpError(404, 'Budget year not found');

  const existingCategories = await listCategoriesByBudgetYear(db, budgetYearId);
  const validation = normalizeCategoryPayload(payload, budgetYear, existingCategories.length + 1);
  if (validation.errors.length > 0) {
    throw httpError(422, 'Category payload is invalid', validation.errors);
  }

  await ensurePercentageLimit(budgetYearId, null, validation.value.percentage);

  return createCategory(db, {
    budget_year_id: budgetYearId,
    ...validation.value
  });
}

export async function updateBudgetCategory(id, payload) {
  const category = await findCategoryById(db, id);
  if (!category) throw httpError(404, 'Budget category not found');

  const budgetYear = await findBudgetYearSummary(db, category.budget_year_id);
  if (!budgetYear) throw httpError(404, 'Budget year not found');

  const validation = normalizeCategoryPayload(payload, budgetYear, category.sort_order);
  if (validation.errors.length > 0) {
    throw httpError(422, 'Category payload is invalid', validation.errors);
  }

  await ensurePercentageLimit(category.budget_year_id, id, validation.value.percentage);

  return updateCategory(db, id, validation.value);
}

export async function deleteBudgetCategory(id) {
  const category = await findCategoryById(db, id);
  if (!category) throw httpError(404, 'Budget category not found');

  await deleteCategory(db, id);
}

async function ensurePercentageLimit(budgetYearId, excludeCategoryId, percentage) {
  const existingBasisPoints = await sumCategoryPercentageBasisPoints(db, budgetYearId, excludeCategoryId);
  const incomingBasisPoints = Math.round(Number(percentage) * 10000);

  if (existingBasisPoints + incomingBasisPoints > 10000) {
    throw httpError(422, 'Total category percentage cannot exceed 100%.', [
      {
        path: 'percentage',
        message: 'Adjust existing categories before adding this percentage.'
      }
    ]);
  }
}
