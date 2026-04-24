import { db } from '../config/db.js';
import {
  createBudgetYear,
  deleteBudgetYear,
  findBudgetYearBySchoolYear,
  findBudgetYearById,
  listBudgetYears,
  updateBudgetYear,
  updateBudgetYearStatus
} from '../repositories/budgetYearRepository.js';
import { httpError } from '../utils/httpError.js';
import {
  normalizeBudgetYearListQuery,
  normalizeBudgetYearPayload,
  normalizeBudgetYearStatusPayload
} from '../validators/budgetYearValidator.js';

export async function getBudgetYears(query) {
  const validation = normalizeBudgetYearListQuery(query);
  if (validation.errors.length > 0) {
    throw httpError(422, 'Budget year query is invalid', validation.errors);
  }

  return listBudgetYears(db, validation.value);
}

export async function getBudgetYear(id) {
  const budgetYear = await findBudgetYearById(db, id);
  if (!budgetYear) throw httpError(404, 'Budget year not found');
  return budgetYear;
}

export async function createBudgetYearRecord(payload) {
  const validation = normalizeBudgetYearPayload(payload);
  if (validation.errors.length > 0) {
    throw httpError(422, 'Budget year payload is invalid', validation.errors);
  }

  const duplicate = await findBudgetYearBySchoolYear(db, validation.value.school_year);
  if (duplicate) {
    throw httpError(409, 'A budget record for this school year already exists.', [
      {
        path: 'school_year',
        message: 'Open the existing record and edit it instead of creating a duplicate.',
        budget_year_id: duplicate.id
      }
    ]);
  }

  const data = await createBudgetYear(db, validation.value);
  return { data, warnings: validation.warnings };
}

export async function updateBudgetYearRecord(id, payload) {
  const existing = await findBudgetYearById(db, id);
  if (!existing) throw httpError(404, 'Budget year not found');

  const validation = normalizeBudgetYearPayload(payload);
  if (validation.errors.length > 0) {
    throw httpError(422, 'Budget year payload is invalid', validation.errors);
  }

  const duplicate = await findBudgetYearBySchoolYear(db, validation.value.school_year, id);
  if (duplicate) {
    throw httpError(409, 'A budget record for this school year already exists.', [
      {
        path: 'school_year',
        message: 'Use a different school year or edit the existing record.',
        budget_year_id: duplicate.id
      }
    ]);
  }

  const data = await updateBudgetYear(db, id, validation.value);
  return { data, warnings: validation.warnings };
}

export async function updateBudgetYearRecordStatus(id, payload) {
  const existing = await findBudgetYearById(db, id);
  if (!existing) throw httpError(404, 'Budget year not found');

  const validation = normalizeBudgetYearStatusPayload(payload);
  if (validation.errors.length > 0) {
    throw httpError(422, 'Budget year status is invalid', validation.errors);
  }

  return updateBudgetYearStatus(db, id, validation.value.status);
}

export async function deleteBudgetYearRecord(id) {
  const deletedCount = await deleteBudgetYear(db, id);
  if (!deletedCount) throw httpError(404, 'Budget year not found');
}
