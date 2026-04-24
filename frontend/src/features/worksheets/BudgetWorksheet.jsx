import { Plus, RefreshCw, Save, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { http } from '../../api/http.js';
import { money, toNumber } from '../budgets/budgetCalculations.js';
import { BUDGET_MONTHS } from '../budgets/budgetTemplate.js';

const emptyNewItem = {
  budget_category_id: '',
  item_name: '',
  annual_amount: '',
  notes: '',
  month_allocations: BUDGET_MONTHS.map((month) => ({
    month_name: month.name,
    month_order: month.order,
    amount: 0
  }))
};

export function BudgetWorksheet() {
  const [records, setRecords] = useState([]);
  const [selectedBudgetId, setSelectedBudgetId] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [budget, setBudget] = useState(null);
  const [draftRows, setDraftRows] = useState({});
  const [newItem, setNewItem] = useState(emptyNewItem);
  const [savingIds, setSavingIds] = useState({});
  const [loadState, setLoadState] = useState('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    let ignore = false;

    async function loadRecords() {
      try {
        const response = await http.get('/budget-years', { params: { sort: 'updated_desc' } });
        const data = response.data.data || [];
        const active = data.find((record) => String(record.status).toLowerCase() === 'active') || data[0];

        if (!ignore) {
          setRecords(data);
          setSelectedBudgetId(active?.id ? String(active.id) : '');
          setLoadState('ready');
        }
      } catch {
        if (!ignore) {
          setRecords([]);
          setLoadState('error');
          setMessage('Unable to load budget records.');
        }
      }
    }

    loadRecords();

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    if (!selectedBudgetId) {
      setBudget(null);
      setDraftRows({});
      return;
    }

    let ignore = false;
    loadBudget(selectedBudgetId, ignore);

    return () => {
      ignore = true;
    };
  }, [selectedBudgetId]);

  async function loadBudget(id, ignore = false) {
    try {
      setLoadState('loading');
      const response = await http.get(`/budget-years/${id}`);
      if (!ignore) {
        const loadedBudget = response.data.data;
        setBudget(loadedBudget);
        setDraftRows(buildDraftRows(loadedBudget));
        setSelectedCategoryId('');
        setNewItem((current) => ({
          ...emptyNewItem,
          budget_category_id: loadedBudget.categories?.[0]?.id ? String(loadedBudget.categories[0].id) : current.budget_category_id
        }));
        setLoadState('ready');
      }
    } catch {
      if (!ignore) {
        setBudget(null);
        setDraftRows({});
        setLoadState('error');
        setMessage('Unable to load worksheet.');
      }
    }
  }

  const rows = useMemo(() => flattenRows(budget), [budget]);
  const visibleRows = useMemo(() => (
    selectedCategoryId
      ? rows.filter((row) => String(row.categoryId) === String(selectedCategoryId))
      : rows
  ), [rows, selectedCategoryId]);
  const totals = useMemo(() => {
    const annualTotal = rows.reduce((sum, row) => sum + toNumber(draftRows[row.id]?.annual_amount), 0);
    const monthlyTotal = rows.reduce((sum, row) => sum + sumMonths(draftRows[row.id]?.month_allocations || []), 0);

    return {
      annualTotal,
      monthlyTotal,
      difference: monthlyTotal - annualTotal
    };
  }, [draftRows, rows]);

  function updateDraft(id, field, value) {
    setDraftRows((current) => ({
      ...current,
      [id]: {
        ...current[id],
        [field]: value
      }
    }));
  }

  function updateDraftMonth(id, monthOrder, value) {
    setDraftRows((current) => ({
      ...current,
      [id]: {
        ...current[id],
        month_allocations: current[id].month_allocations.map((allocation) => (
          allocation.month_order === monthOrder ? { ...allocation, amount: value } : allocation
        ))
      }
    }));
  }

  async function saveExistingItem(row) {
    const draft = draftRows[row.id];
    if (!draft) return;

    try {
      setSavingIds((current) => ({ ...current, [row.id]: true }));
      const response = await http.put(`/budget-items/${row.id}`, normalizeItemPayload(draft));
      setMessage(buildSaveMessage('Item saved.', response.data.warnings));
      await loadBudget(selectedBudgetId);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to save item.');
    } finally {
      setSavingIds((current) => ({ ...current, [row.id]: false }));
    }
  }

  async function saveAllRows() {
    try {
      for (const row of rows) {
        const draft = draftRows[row.id];
        if (draft) {
          await http.put(`/budget-items/${row.id}`, normalizeItemPayload(draft));
        }
      }
      setMessage('Worksheet saved.');
      await loadBudget(selectedBudgetId);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to save worksheet.');
    }
  }

  async function distributeAllRows() {
    if (!selectedBudgetId) return;
    const confirmed = window.confirm('Distribute every item annual amount evenly across June to March? This will replace current monthly values for this budget.');
    if (!confirmed) return;

    try {
      const response = await http.post(`/budget-years/${selectedBudgetId}/items/distribute-monthly`);
      setMessage(response.data.message || 'Monthly allocations distributed.');
      await loadBudget(selectedBudgetId);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to distribute monthly allocations.');
    }
  }

  async function addItem() {
    if (!newItem.budget_category_id) {
      setMessage('Select a category before adding an item.');
      return;
    }

    try {
      const response = await http.post(`/budget-categories/${newItem.budget_category_id}/items`, normalizeItemPayload(newItem));
      setMessage(buildSaveMessage('Item added.', response.data.warnings));
      setNewItem({
        ...emptyNewItem,
        budget_category_id: newItem.budget_category_id
      });
      await loadBudget(selectedBudgetId);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to add item.');
    }
  }

  async function deleteItem(id) {
    const confirmed = window.confirm('Delete this budget item and its monthly allocations?');
    if (!confirmed) return;

    try {
      await http.delete(`/budget-items/${id}`);
      setMessage('Item deleted.');
      await loadBudget(selectedBudgetId);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to delete item.');
    }
  }

  function spreadNewItemAnnual() {
    setNewItem((current) => ({
      ...current,
      month_allocations: splitAmount(current.annual_amount)
    }));
  }

  function spreadExistingItem(rowId) {
    setDraftRows((current) => ({
      ...current,
      [rowId]: {
        ...current[rowId],
        month_allocations: splitAmount(current[rowId]?.annual_amount)
      }
    }));
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
        <PageHeader title="Worksheets" description="Encode budget items and June to March monthly allocations." />
        <div className="flex flex-wrap gap-2">
          <select className="field-input mt-0 w-64" value={selectedBudgetId} onChange={(event) => setSelectedBudgetId(event.target.value)}>
            <option value="">Select budget record</option>
            {records.map((record) => (
              <option key={record.id} value={record.id}>{record.school_year} - {record.school_name}</option>
            ))}
          </select>
          <button type="button" className="btn-secondary" onClick={() => selectedBudgetId && loadBudget(selectedBudgetId)}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Refresh
          </button>
          <button type="button" className="btn-secondary" onClick={distributeAllRows} disabled={rows.length === 0}>
            Spread All
          </button>
          <button type="button" className="btn-primary" onClick={saveAllRows} disabled={rows.length === 0}>
            <Save className="h-4 w-4" aria-hidden="true" />
            Save Worksheet
          </button>
        </div>
      </div>

      {message && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-medium text-blue-800">
          {message}
        </div>
      )}

      {loadState === 'error' && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800">
          API is not reachable or the worksheet cannot be loaded.
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-4">
        <Metric label="Total Budget" value={money(budget?.total_budget || 0)} sub={budget?.school_year || 'No selected budget'} />
        <Metric label="Annual Item Total" value={money(totals.annualTotal)} sub={`${rows.length} encoded items`} />
        <Metric label="Monthly Total" value={money(totals.monthlyTotal)} sub="Sum of June-March values" />
        <Metric label="Difference" value={money(totals.difference)} sub="Monthly less annual" tone={totals.difference === 0 ? 'good' : 'warn'} />
      </div>

      <section className="ui-card p-3">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="ui-card-title">Add Budget Item</h2>
          <button type="button" className="btn-secondary" onClick={spreadNewItemAnnual}>Spread Annual</button>
        </div>
        <div className="grid gap-2 lg:grid-cols-[1fr_1.2fr_0.7fr_auto]">
          <select
            className="field-input mt-0"
            value={newItem.budget_category_id}
            onChange={(event) => setNewItem((current) => ({ ...current, budget_category_id: event.target.value }))}
          >
            <option value="">Select category</option>
            {(budget?.categories || []).map((category) => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>
          <input
            className="field-input mt-0"
            placeholder="Item name"
            value={newItem.item_name}
            onChange={(event) => setNewItem((current) => ({ ...current, item_name: event.target.value }))}
          />
          <input
            className="field-input mt-0 text-right"
            placeholder="Annual amount"
            value={newItem.annual_amount}
            onChange={(event) => setNewItem((current) => ({ ...current, annual_amount: event.target.value }))}
          />
          <button type="button" className="btn-primary" onClick={addItem}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Item
          </button>
        </div>
      </section>

      <section className="ui-card overflow-hidden">
        <div className="flex flex-col gap-2 border-b border-slate-200 px-4 py-2.5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="ui-card-title">Monthly Allocation Worksheet</h2>
            <p className="mt-0.5 text-[11px] text-slate-600">
              {loadState === 'loading' ? 'Loading...' : `${visibleRows.length} shown / ${rows.length} items`}
            </p>
          </div>
          <select
            className="field-input mt-0 w-full lg:w-72"
            value={selectedCategoryId}
            onChange={(event) => setSelectedCategoryId(event.target.value)}
          >
            <option value="">All categories</option>
            {(budget?.categories || []).map((category) => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>
        </div>
        <div className="max-h-[58vh] overflow-auto">
          <table className="w-full min-w-[1260px] text-[11px]">
            <thead className="sticky top-0 z-10 bg-slate-50 text-slate-600 shadow-[0_1px_0_0_#e2e8f0]">
              <tr>
                <th className="sticky left-0 z-20 bg-slate-50 px-3 py-2 text-left font-semibold">Category</th>
                <th className="sticky left-[168px] z-20 bg-slate-50 px-3 py-2 text-left font-semibold">Item</th>
                <th className="px-3 py-2 text-right font-semibold">Annual</th>
                <th className="px-3 py-2 text-right font-semibold">Monthly Total</th>
                <th className="px-3 py-2 text-right font-semibold">Difference</th>
                {BUDGET_MONTHS.map((month) => (
                  <th key={month.order} className="px-2 py-2 text-right font-semibold">{month.shortName}</th>
                ))}
                <th className="px-3 py-2 text-center font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleRows.map((row) => {
                const draft = draftRows[row.id];
                const monthlyTotal = sumMonths(draft?.month_allocations || []);
                const annual = toNumber(draft?.annual_amount);
                const difference = monthlyTotal - annual;
                const balanced = Math.abs(difference) < 0.01;

                return (
                  <tr key={row.id} className={balanced ? 'bg-white' : 'bg-amber-50/70'}>
                    <td className={`sticky left-0 z-[5] w-[168px] max-w-[168px] px-3 py-2 font-medium text-slate-700 ${balanced ? 'bg-white' : 'bg-amber-50'}`}>
                      <span className="line-clamp-2">{row.categoryName}</span>
                    </td>
                    <td className={`sticky left-[168px] z-[5] w-[250px] px-3 py-2 ${balanced ? 'bg-white' : 'bg-amber-50'}`}>
                      <input
                        className="h-7 w-full rounded-md border border-slate-300 px-2 text-xs outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                        value={draft?.item_name || ''}
                        onChange={(event) => updateDraft(row.id, 'item_name', event.target.value)}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        className="h-7 w-24 rounded-md border border-slate-300 px-2 text-right text-xs tabular-nums outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                        value={draft?.annual_amount || ''}
                        onChange={(event) => updateDraft(row.id, 'annual_amount', event.target.value)}
                      />
                    </td>
                    <td className="px-3 py-2 text-right font-medium tabular-nums">{money(monthlyTotal)}</td>
                    <td className={`px-3 py-2 text-right font-medium tabular-nums ${balanced ? 'text-green-700' : 'text-amber-700'}`}>{money(difference)}</td>
                    {BUDGET_MONTHS.map((month) => {
                      const allocation = draft?.month_allocations?.find((itemMonth) => itemMonth.month_order === month.order);
                      return (
                        <td key={month.order} className="px-2 py-2">
                          <input
                            className="h-7 w-20 rounded-md border border-slate-300 px-2 text-right text-xs tabular-nums outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                            value={allocation?.amount ?? 0}
                            onChange={(event) => updateDraftMonth(row.id, month.order, event.target.value)}
                          />
                        </td>
                      );
                    })}
                    <td className="px-3 py-2">
                      <div className="flex justify-center gap-1.5">
                        <button type="button" className="btn-secondary h-7 px-2" onClick={() => spreadExistingItem(row.id)} title="Spread annual amount across months">
                          Spread
                        </button>
                        <button type="button" className="icon-button h-7 w-7 text-blue-700" onClick={() => saveExistingItem(row)} title="Save item" disabled={savingIds[row.id]}>
                          <Save className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button type="button" className="icon-button h-7 w-7 text-red-700" onClick={() => deleteItem(row.id)} title="Delete item">
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {visibleRows.length === 0 && loadState !== 'loading' && (
                <tr>
                  <td colSpan={16} className="px-4 py-8 text-center text-sm text-slate-500">
                    No worksheet items found for the selected budget/category.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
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

function Metric({ label, value, sub, tone }) {
  return (
    <div className="ui-card p-3">
      <p className="text-xs font-medium text-slate-600">{label}</p>
      <p className={`mt-1 truncate text-base font-semibold tabular-nums ${tone === 'warn' ? 'text-amber-700' : tone === 'good' ? 'text-green-700' : 'text-slate-950'}`}>{value}</p>
      <p className="mt-0.5 text-xs text-blue-700">{sub}</p>
    </div>
  );
}

function buildDraftRows(budget) {
  return Object.fromEntries(flattenRows(budget).map((row) => [
    row.id,
    {
      item_name: row.item_name,
      annual_amount: String(toNumber(row.annual_amount)),
      notes: row.notes || '',
      month_allocations: BUDGET_MONTHS.map((month) => {
        const allocation = (row.month_allocations || []).find((itemMonth) => Number(itemMonth.month_order) === month.order);
        return {
          month_name: month.name,
          month_order: month.order,
          amount: String(toNumber(allocation?.amount || 0))
        };
      })
    }
  ]));
}

function flattenRows(budget) {
  return (budget?.categories || []).flatMap((category) => (
    (category.items || []).map((item) => ({
      ...item,
      categoryId: category.id,
      categoryName: category.name
    }))
  ));
}

function normalizeItemPayload(item) {
  return {
    item_name: item.item_name,
    annual_amount: toNumber(item.annual_amount),
    notes: item.notes || '',
    month_allocations: BUDGET_MONTHS.map((month) => {
      const allocation = (item.month_allocations || []).find((itemMonth) => Number(itemMonth.month_order) === month.order);
      return {
        month_name: month.name,
        month_order: month.order,
        amount: toNumber(allocation?.amount || 0)
      };
    })
  };
}

function sumMonths(allocations) {
  return allocations.reduce((sum, allocation) => sum + toNumber(allocation.amount), 0);
}

function splitAmount(value) {
  const cents = Math.round(toNumber(value) * 100);
  const base = Math.floor(cents / BUDGET_MONTHS.length);
  let remainder = cents - base * BUDGET_MONTHS.length;

  return BUDGET_MONTHS.map((month) => {
    const extra = remainder > 0 ? 1 : 0;
    remainder -= extra;
    return {
      month_name: month.name,
      month_order: month.order,
      amount: ((base + extra) / 100).toFixed(2)
    };
  });
}

function buildSaveMessage(base, warnings = []) {
  if (!warnings || warnings.length === 0) return base;
  return `${base} ${warnings.map((warning) => warning.message).join(' ')}`;
}
