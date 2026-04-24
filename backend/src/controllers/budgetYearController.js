import {
  createBudgetYearRecord,
  deleteBudgetYearRecord,
  getBudgetYear,
  getBudgetYears,
  updateBudgetYearRecord,
  updateBudgetYearRecordStatus
} from '../services/budgetYearService.js';
import { buildBudgetExcelExport } from '../services/budgetExportService.js';
import { buildBudgetPdfExport } from '../services/budgetPdfService.js';

export async function index(req, res, next) {
  try {
    const data = await getBudgetYears(req.query);
    res.json({ success: true, message: 'Budget years retrieved', data });
  } catch (error) {
    next(error);
  }
}

export async function show(req, res, next) {
  try {
    const data = await getBudgetYear(Number(req.params.id));
    res.json({ success: true, message: 'Budget year retrieved', data });
  } catch (error) {
    next(error);
  }
}

export async function exportExcel(req, res, next) {
  try {
    const exportFile = await buildBudgetExcelExport(Number(req.params.id));
    res.setHeader('Content-Type', 'application/vnd.ms-excel; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${exportFile.filename}"`);
    res.send(exportFile.content);
  } catch (error) {
    next(error);
  }
}

export async function exportPdf(req, res, next) {
  try {
    const exportFile = await buildBudgetPdfExport(Number(req.params.id));
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${exportFile.filename}"`);
    res.send(exportFile.content);
  } catch (error) {
    next(error);
  }
}

export async function store(req, res, next) {
  try {
    const result = await createBudgetYearRecord(req.body);
    res.status(201).json({
      success: true,
      message: 'Budget year created',
      data: result.data,
      warnings: result.warnings
    });
  } catch (error) {
    next(error);
  }
}

export async function update(req, res, next) {
  try {
    const result = await updateBudgetYearRecord(Number(req.params.id), req.body);
    res.json({
      success: true,
      message: 'Budget year updated',
      data: result.data,
      warnings: result.warnings
    });
  } catch (error) {
    next(error);
  }
}

export async function updateStatus(req, res, next) {
  try {
    const data = await updateBudgetYearRecordStatus(Number(req.params.id), req.body);
    res.json({ success: true, message: 'Budget year status updated', data });
  } catch (error) {
    next(error);
  }
}

export async function destroy(req, res, next) {
  try {
    await deleteBudgetYearRecord(Number(req.params.id));
    res.json({ success: true, message: 'Budget year deleted' });
  } catch (error) {
    next(error);
  }
}
