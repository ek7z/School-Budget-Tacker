import {
  createBudgetItem,
  deleteBudgetItem,
  distributeBudgetYearMonthlyAllocations,
  getBudgetItems,
  updateBudgetItem
} from '../services/budgetItemService.js';

export async function index(req, res, next) {
  try {
    const data = await getBudgetItems(Number(req.params.budgetYearId));
    res.json({ success: true, message: 'Budget items retrieved', data });
  } catch (error) {
    next(error);
  }
}

export async function store(req, res, next) {
  try {
    const result = await createBudgetItem(Number(req.params.categoryId), req.body);
    res.status(201).json({
      success: true,
      message: 'Budget item created',
      data: result.data,
      warnings: result.warnings
    });
  } catch (error) {
    next(error);
  }
}

export async function update(req, res, next) {
  try {
    const result = await updateBudgetItem(Number(req.params.id), req.body);
    res.json({
      success: true,
      message: 'Budget item updated',
      data: result.data,
      warnings: result.warnings
    });
  } catch (error) {
    next(error);
  }
}

export async function destroy(req, res, next) {
  try {
    await deleteBudgetItem(Number(req.params.id));
    res.json({ success: true, message: 'Budget item deleted' });
  } catch (error) {
    next(error);
  }
}

export async function distribute(req, res, next) {
  try {
    const data = await distributeBudgetYearMonthlyAllocations(Number(req.params.budgetYearId));
    res.json({
      success: true,
      message: `Distributed annual amounts across monthly allocations for ${data.updated_item_count} item(s).`,
      data
    });
  } catch (error) {
    next(error);
  }
}
