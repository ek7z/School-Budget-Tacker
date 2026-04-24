import { Eye, Folder, Pencil, Plus, RefreshCw, Trash2, WalletCards } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { http } from '../../api/http.js';
import { CATEGORY_TEMPLATE } from '../budgets/budgetTemplate.js';
import { computeCategoryAllocation, money } from '../budgets/budgetCalculations.js';

const fallbackTotalBudget = 140700;
const emptyCategoryForm = {
  name: '',
  percentage: '',
  notes: ''
};

export function BudgetCategories() {
  const [searchParams, setSearchParams] = useSearchParams();
  const budgetYearId = searchParams.get('budgetYearId');
  const [records, setRecords] = useState([]);
  const [budgetYear, setBudgetYear] = useState(null);
  const [status, setStatus] = useState('idle');
  const [categoryForm, setCategoryForm] = useState(emptyCategoryForm);
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [formMessage, setFormMessage] = useState('');
  const [formErrors, setFormErrors] = useState([]);

  useEffect(() => {
    let ignore = false;

    async function loadRecords() {
      try {
        const response = await http.get('/budget-years', { params: { sort: 'updated_desc' } });
        const data = response.data.data || [];
        const active = data.find((record) => String(record.status).toLowerCase() === 'active') || data[0];

        if (!ignore) {
          setRecords(data);
          if (!budgetYearId && active?.id) {
            setSearchParams({ budgetYearId: String(active.id) }, { replace: true });
          }
        }
      } catch {
        if (!ignore) setRecords([]);
      }
    }

    loadRecords();

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    if (!budgetYearId) {
      setBudgetYear(null);
      setStatus('idle');
      return;
    }

    let ignore = false;
    setStatus('loading');

    loadBudgetYear(budgetYearId, ignore)
      .catch(() => {
        if (!ignore) {
          setBudgetYear(null);
          setStatus('error');
        }
      });

    return () => {
      ignore = true;
    };
  }, [budgetYearId]);

  async function loadBudgetYear(id, ignore = false) {
    const response = await http.get(`/budget-years/${id}`);
    if (!ignore) {
      setBudgetYear(response.data.data);
      setStatus('ready');
    }
  }

  async function saveCategory() {
    if (!budgetYearId) {
      setFormMessage('Select or save a budget setup before managing categories.');
      return;
    }

    setFormMessage('');
    setFormErrors([]);

    const payload = {
      name: categoryForm.name,
      percentage: Number(categoryForm.percentage) / 100,
      sort_order: editingCategoryId ? undefined : rows.length + 1
    };

    try {
      if (editingCategoryId) {
        await http.put(`/budget-categories/${editingCategoryId}`, payload);
        setFormMessage('Category updated.');
      } else {
        await http.post(`/budget-years/${budgetYearId}/categories`, payload);
        setFormMessage('Category added.');
      }

      setCategoryForm(emptyCategoryForm);
      setEditingCategoryId(null);
      await loadBudgetYear(budgetYearId);
    } catch (error) {
      const data = error.response?.data;
      setFormMessage(data?.message || 'Unable to save category.');
      setFormErrors(data?.errors || []);
    }
  }

  async function deleteCategory(id) {
    if (!id) return;
    const confirmed = window.confirm('Delete this category? Items under it will also be deleted.');
    if (!confirmed) return;

    try {
      await http.delete(`/budget-categories/${id}`);
      setFormMessage('Category deleted.');
      setCategoryForm(emptyCategoryForm);
      setEditingCategoryId(null);
      await loadBudgetYear(budgetYearId);
    } catch (error) {
      setFormMessage(error.response?.data?.message || 'Unable to delete category.');
    }
  }

  function editCategory(row) {
    setEditingCategoryId(row.id);
    setCategoryForm({
      name: row.name,
      percentage: formatPercentInput(row.percentage),
      notes: ''
    });
    setFormMessage('');
    setFormErrors([]);
  }

  function resetForm() {
    setEditingCategoryId(null);
    setCategoryForm(emptyCategoryForm);
    setFormMessage('');
    setFormErrors([]);
  }

  const totalBudget = Number(budgetYear?.total_budget || fallbackTotalBudget);
  const rows = useMemo(() => {
    const sourceCategories = budgetYear?.categories?.length
      ? budgetYear.categories
      : CATEGORY_TEMPLATE;

    return sourceCategories.map((category, index) => {
      const allocated = category.allocated_amount
        ? Number(category.allocated_amount)
        : computeCategoryAllocation(totalBudget, category.percentage);
      const categoryItems = category.items || [];
      const actualUsed = categoryItems.reduce((sum, item) => sum + Number(item.annual_amount || 0), 0);
      const used = Math.round(allocated * [0.72, 0.45, 0.82, 1.05, 0.55, 0.74][index]);

      return {
        id: category.id,
        order: index + 1,
        name: category.name,
        percentage: category.percentage,
        allocated,
        used: categoryItems.length ? actualUsed : used,
        remaining: allocated - (categoryItems.length ? actualUsed : used)
      };
    });
  }, [budgetYear, totalBudget]);

  const totalAllocated = rows.reduce((sum, row) => sum + row.allocated, 0);
  const totalUsed = rows.reduce((sum, row) => sum + row.used, 0);
  const remaining = totalAllocated - totalUsed;
  const totalPercent = rows.reduce((sum, row) => sum + Number(row.percentage || 0), 0);
  const percentIsComplete = Math.round(totalPercent * 10000) === 10000;

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
        <PageHeader
          title="Budget Categories"
          description={budgetYear ? `${budgetYear.school_year} allocation setup` : 'Set category allocations and monitor category usage.'}
        />
        <div className="flex flex-wrap gap-2">
          <select
            className="field-input mt-0 w-72"
            value={budgetYearId || ''}
            onChange={(event) => setSearchParams(event.target.value ? { budgetYearId: event.target.value } : {}, { replace: true })}
          >
            <option value="">Select budget record</option>
            {records.map((record) => (
              <option key={record.id} value={record.id}>{record.school_year} - {record.school_name}</option>
            ))}
          </select>
          <button type="button" className="btn-primary" onClick={resetForm}>
            <Plus className="h-5 w-5" aria-hidden="true" />
            Add Category
          </button>
          <button type="button" className="btn-secondary" onClick={() => budgetYearId && loadBudgetYear(budgetYearId)}>
            <RefreshCw className="h-5 w-5" aria-hidden="true" />
            Recalculate Allocations
          </button>
        </div>
      </div>

      {status === 'loading' && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-medium text-blue-800">
          Loading saved budget categories...
        </div>
      )}

      {status === 'error' && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800">
          Unable to load the selected budget year. Showing template categories.
        </div>
      )}

      {!budgetYearId && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
          Save or open a budget setup first to manage real categories. Showing template categories for now.
        </div>
      )}

      {budgetYearId && !percentIsComplete && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
          Category percentages must total exactly 100%. Current total: {formatPercent(totalPercent)}.
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        <Metric icon={WalletCards} label="Total Budget" value={money(totalBudget)} sub="100% of total budget" tint="blue" />
        <Metric icon={WalletCards} label="Percent Total" value={formatPercent(totalPercent)} sub={percentIsComplete ? 'Complete allocation' : 'Must equal 100%'} tint={percentIsComplete ? 'green' : 'amber'} />
        <Metric icon={WalletCards} label="Total Allocated" value={money(totalAllocated)} sub={`${formatPercent(totalBudget > 0 ? totalAllocated / totalBudget : 0)} of budget`} tint="green" />
        <Metric icon={WalletCards} label="Total Remaining" value={money(remaining)} sub={`${Math.round((remaining / totalBudget) * 100)}% remaining`} tint="green" />
        <Metric icon={Folder} label="Category Count" value={String(rows.length)} sub="Active categories" tint="purple" />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_330px]">
        <section className="ui-card overflow-hidden">
          <div className="ui-card-header">
            <h2 className="ui-card-title">Category Allocation List</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[840px] text-xs">
              <thead className="bg-slate-50 text-xs text-slate-600">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold">Order</th>
                  <th className="px-4 py-3 text-left font-semibold">Category Name</th>
                  <th className="px-4 py-3 text-right font-semibold">Percentage</th>
                  <th className="px-4 py-3 text-right font-semibold">Allocated Amount</th>
                  <th className="px-4 py-3 text-right font-semibold">Current Item Total</th>
                  <th className="px-4 py-3 text-right font-semibold">Remaining Balance</th>
                  <th className="px-4 py-3 text-left font-semibold">Status</th>
                  <th className="px-4 py-3 text-center font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row) => (
                  <tr key={row.id || row.name} className={row.remaining < 0 ? 'bg-red-50/70' : row.remaining < row.allocated * 0.15 ? 'bg-amber-50/70' : 'bg-white'}>
                    <td className="px-4 py-2"><span className="inline-flex h-7 w-9 items-center justify-center rounded-md border border-slate-200 bg-white font-medium">{row.order}</span></td>
                    <td className="max-w-52 px-4 py-2 font-medium text-slate-950">{row.name}</td>
                    <td className="px-4 py-2 text-right tabular-nums">{Math.round(row.percentage * 100)}%</td>
                    <td className="px-4 py-2 text-right tabular-nums">{money(row.allocated)}</td>
                    <td className="px-4 py-2 text-right tabular-nums">{money(row.used)}</td>
                    <td className={`px-4 py-2 text-right font-medium tabular-nums ${row.remaining < 0 ? 'text-red-700' : 'text-green-700'}`}>{money(row.remaining)}</td>
                    <td className="px-4 py-2"><CategoryStatus remaining={row.remaining} allocated={row.allocated} /></td>
                    <td className="px-4 py-2">
                      <div className="flex justify-center gap-2">
                        <SmallIcon icon={Eye} disabled={!row.id} />
                        <SmallIcon icon={Pencil} disabled={!row.id} onClick={() => editCategory(row)} />
                        <SmallIcon icon={Trash2} danger disabled={!row.id} onClick={() => deleteCategory(row.id)} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="ui-card p-4">
          <h2 className="ui-card-title">{editingCategoryId ? 'Edit Category' : 'Add Category'}</h2>
          <div className="mt-3 space-y-3">
            <Field label="Category Name" required>
              <input
                className="field-input"
                placeholder="Enter category name"
                value={categoryForm.name}
                onChange={(event) => setCategoryForm((current) => ({ ...current, name: event.target.value }))}
              />
            </Field>
            <Field label="Percentage" required>
              <input
                className="field-input text-right"
                placeholder="Enter percentage"
                value={categoryForm.percentage}
                onChange={(event) => setCategoryForm((current) => ({ ...current, percentage: event.target.value }))}
              />
            </Field>
            <Field label="Allocated Amount" required>
              <div className="mt-1 flex h-9 overflow-hidden rounded-md border border-slate-300 text-sm">
                <span className="flex w-12 items-center justify-center border-r border-slate-200 bg-slate-50 font-semibold">P</span>
                <input
                  className="min-w-0 flex-1 px-3 outline-none"
                  value={money(computeCategoryAllocation(totalBudget, Number(categoryForm.percentage || 0) / 100))}
                  readOnly
                />
              </div>
              <p className="mt-2 text-sm text-blue-700">Auto-computed from total budget and percentage.</p>
            </Field>
            <Field label="Notes">
              <textarea className="min-h-16 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" placeholder="Enter notes (optional)" />
            </Field>
            {formMessage && (
              <div className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-medium text-blue-800">
                {formMessage}
                {formErrors.length > 0 && (
                  <ul className="mt-1 list-disc pl-4">
                    {formErrors.map((error, index) => <li key={index}>{error.message}</li>)}
                  </ul>
                )}
              </div>
            )}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button className="btn-primary" type="button" onClick={saveCategory} disabled={!budgetYearId}>
                {editingCategoryId ? 'Update Category' : 'Save Category'}
              </button>
              <button className="btn-secondary" type="button" onClick={resetForm}>Cancel</button>
            </div>
          </div>
        </section>
      </div>
    </section>
  );
}

function PageHeader({ title, description }) {
  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-950">{title}</h1>
      <p className="mt-0.5 text-xs text-slate-600">{description}</p>
    </div>
  );
}

function Metric({ icon: Icon, label, value, sub, tint }) {
  const tintMap = {
    blue: 'bg-blue-50 text-blue-700',
    green: 'bg-green-50 text-green-700',
    purple: 'bg-violet-50 text-violet-700',
    amber: 'bg-amber-50 text-amber-700'
  };
  return (
    <div className="ui-card p-3">
      <div className="flex items-center gap-3">
        <div className={`flex h-9 w-9 flex-none items-center justify-center rounded-full ${tintMap[tint]}`}>
          <Icon className="h-4 w-4" aria-hidden="true" />
        </div>
        <div>
          <p className="text-xs font-medium text-slate-700">{label}</p>
          <p className="text-base font-semibold tabular-nums">{value}</p>
          <p className="mt-0.5 text-xs text-blue-700">{sub}</p>
        </div>
      </div>
    </div>
  );
}

function CategoryStatus({ remaining, allocated }) {
  if (remaining < 0) return <span className="rounded-md bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">Overallocated</span>;
  if (remaining < allocated * 0.15) return <span className="rounded-md bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">Warning</span>;
  return <span className="rounded-md bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">Balanced</span>;
}

function SmallIcon({ icon: Icon, danger, disabled, onClick }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex h-8 w-8 items-center justify-center rounded-md border disabled:cursor-not-allowed disabled:opacity-50 ${danger ? 'border-red-200 text-red-700 hover:bg-red-50' : 'border-blue-200 text-blue-700 hover:bg-blue-50'}`}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}

function Field({ label, required, children }) {
  return (
    <label>
      <span className="field-label">{label} {required && <span className="text-red-600">*</span>}</span>
      {children}
    </label>
  );
}

function formatPercentInput(value) {
  const percent = Number(value || 0) * 100;
  return Number.isInteger(percent) ? String(percent) : percent.toFixed(2);
}

function formatPercent(value) {
  const percent = Number(value || 0) * 100;
  return `${Number.isInteger(percent) ? percent : percent.toFixed(2)}%`;
}
