import {
  createBudgetCategory,
  deleteBudgetCategory,
  getBudgetCategories,
  updateBudgetCategory
} from '../services/budgetCategoryService.js';

export async function index(req, res, next) {
  try {
    const data = await getBudgetCategories(Number(req.params.budgetYearId));
    res.json({ success: true, message: 'Budget categories retrieved', data });
  } catch (error) {
    next(error);
  }
}

export async function store(req, res, next) {
  try {
    const data = await createBudgetCategory(Number(req.params.budgetYearId), req.body);
    res.status(201).json({ success: true, message: 'Budget category created', data });
  } catch (error) {
    next(error);
  }
}

export async function update(req, res, next) {
  try {
    const data = await updateBudgetCategory(Number(req.params.id), req.body);
    res.json({ success: true, message: 'Budget category updated', data });
  } catch (error) {
    next(error);
  }
}

export async function destroy(req, res, next) {
  try {
    await deleteBudgetCategory(Number(req.params.id));
    res.json({ success: true, message: 'Budget category deleted' });
  } catch (error) {
    next(error);
  }
}
