import { Download, FileText, Printer, RefreshCw } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { http } from '../../api/http.js';
import { money } from '../budgets/budgetCalculations.js';
import { BUDGET_MONTHS } from '../budgets/budgetTemplate.js';

export function BudgetReport() {
  const [records, setRecords] = useState([]);
  const [selectedBudgetId, setSelectedBudgetId] = useState('');
  const [budget, setBudget] = useState(null);
  const [settings, setSettings] = useState(null);
  const [loadState, setLoadState] = useState('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    let ignore = false;

    async function loadRecords() {
      try {
        setLoadState('loading');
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
          setBudget(null);
          setLoadState('error');
          setMessage('Backend is not reachable. Start the backend server to load reports.');
        }
      }
    }

    loadRecords();

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    let ignore = false;

    http.get('/settings')
      .then((response) => {
        if (!ignore) setSettings(response.data.data);
      })
      .catch(() => {
        if (!ignore) setSettings(null);
      });

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    if (!selectedBudgetId) {
      setBudget(null);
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
        setBudget(response.data.data);
        setLoadState('ready');
        setMessage('');
      }
    } catch {
      if (!ignore) {
        setBudget(null);
        setLoadState('error');
        setMessage('Unable to load the selected budget report.');
      }
    }
  }

  const report = useMemo(() => buildReport(budget), [budget]);

  async function downloadExcel() {
    if (!budget) return;

    try {
      const response = await http.get(`/budget-years/${budget.id}/export/excel`, {
        responseType: 'blob'
      });
      const blob = new Blob([response.data], { type: 'application/vnd.ms-excel' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `canteen-budget-${safeFilename(budget.school_year)}.xls`;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setMessage('Unable to export Excel file.');
    }
  }

  async function downloadPdf() {
    if (!budget) return;

    try {
      const response = await http.get(`/budget-years/${budget.id}/export/pdf`, {
        responseType: 'blob'
      });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `canteen-budget-${safeFilename(budget.school_year)}.pdf`;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setMessage('Unable to export PDF file.');
    }
  }

  return (
    <section className="space-y-4">
      <div className="print-hidden flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
        <PageHeader title="Reports" description="Review and print the annual school canteen budget summary." />
        <div className="flex flex-wrap gap-2">
          <select className="field-input mt-0 w-72" value={selectedBudgetId} onChange={(event) => setSelectedBudgetId(event.target.value)}>
            <option value="">Select budget record</option>
            {records.map((record) => (
              <option key={record.id} value={record.id}>{record.school_year} - {record.school_name}</option>
            ))}
          </select>
          <button type="button" className="btn-secondary" onClick={() => selectedBudgetId && loadBudget(selectedBudgetId)}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Refresh
          </button>
          <button type="button" className="btn-primary" onClick={() => window.print()} disabled={!budget}>
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print Summary
          </button>
          <button type="button" className="btn-secondary" onClick={downloadPdf} disabled={!budget}>
            <FileText className="h-4 w-4" aria-hidden="true" />
            Export PDF
          </button>
          <button type="button" className="btn-secondary" onClick={downloadExcel} disabled={!budget}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Export Excel
          </button>
        </div>
      </div>

      {message && (
        <div className="print-hidden rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
          {message}
        </div>
      )}

      {budget && (
        <div className="print-hidden rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-800">
          Use Print Summary for browser printing, Export PDF for a generated PDF file, or Export Excel for spreadsheet review.
        </div>
      )}

      {loadState === 'loading' && (
        <div className="print-hidden rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-medium text-blue-800">
          Loading report...
        </div>
      )}

      {!budget && loadState !== 'loading' && (
        <div className="print-hidden rounded-lg border border-slate-200 bg-white px-3 py-8 text-center text-sm text-slate-500">
          No report selected.
        </div>
      )}

      {budget && (
        <ReportDocument budget={budget} report={report} settings={settings} />
      )}
    </section>
  );
}

function ReportDocument({ budget, report, settings }) {
  const generatedAt = new Date().toLocaleString('en-PH', {
    dateStyle: 'medium',
    timeStyle: 'short'
  });

  return (
    <article className="report-page space-y-4">
      <section className="ui-card print-card p-5">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">School Canteen Fund</p>
          <h1 className="mt-1 text-xl font-bold text-slate-950">Annual Budget Preparation Summary</h1>
          <p className="mt-1 text-sm font-semibold text-slate-700">{budget.school_name}</p>
          {settings?.school_address && <p className="text-xs text-slate-600">{settings.school_address}</p>}
          {settings?.division_name && <p className="text-xs text-slate-600">{settings.division_name}</p>}
          <p className="text-xs text-slate-600">School Year {budget.school_year}</p>
          <p className="mt-1 text-[11px] text-slate-500">Generated {generatedAt}</p>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-5">
          <Metric label="Total Budget" value={money(budget.total_budget)} />
          <Metric label="Average Gain" value={money(budget.avg_gain_per_capita)} />
          <Metric label="Enrollment" value={Number(budget.total_enrollment || 0).toLocaleString()} />
          <Metric label="Months" value={budget.months_count} />
          <Metric label="Remaining" value={money(report.remaining)} tone={report.remaining < 0 ? 'warn' : 'good'} />
        </div>

        <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">
          Formula: Average Gain Per Capita x Enrollment x Months Count = {money(budget.avg_gain_per_capita)} x {Number(budget.total_enrollment || 0).toLocaleString()} x {budget.months_count} = {money(budget.total_budget)}
        </div>

        <ValidationSummary report={report} />
      </section>

      <section className="ui-card print-card overflow-hidden">
        <div className="ui-card-header">
          <h2 className="ui-card-title">Category Allocation Summary</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-xs">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-2 text-left font-semibold">Category</th>
                <th className="px-4 py-2 text-right font-semibold">Percent</th>
                <th className="px-4 py-2 text-right font-semibold">Allocated</th>
                <th className="px-4 py-2 text-right font-semibold">Item Total</th>
                <th className="px-4 py-2 text-right font-semibold">Remaining</th>
                <th className="px-4 py-2 text-right font-semibold">Items</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {report.categoryRows.map((row) => (
                <tr key={row.id}>
                  <td className="px-4 py-2 font-medium text-slate-950">{row.name}</td>
                  <td className="px-4 py-2 text-right tabular-nums">{formatPercent(row.percentage)}</td>
                  <td className="px-4 py-2 text-right tabular-nums">{money(row.allocated)}</td>
                  <td className="px-4 py-2 text-right tabular-nums">{money(row.itemTotal)}</td>
                  <td className={`px-4 py-2 text-right font-medium tabular-nums ${row.remaining < 0 ? 'text-red-700' : 'text-green-700'}`}>{money(row.remaining)}</td>
                  <td className="px-4 py-2 text-right tabular-nums">{row.itemCount}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t border-slate-200 bg-slate-50 font-semibold">
              <tr>
                <td className="px-4 py-2">Total</td>
                <td className="px-4 py-2 text-right tabular-nums">{formatPercent(report.percentTotal)}</td>
                <td className="px-4 py-2 text-right tabular-nums">{money(report.totalAllocated)}</td>
                <td className="px-4 py-2 text-right tabular-nums">{money(report.itemTotal)}</td>
                <td className="px-4 py-2 text-right tabular-nums">{money(report.remaining)}</td>
                <td className="px-4 py-2 text-right tabular-nums">{report.itemCount}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <section className="ui-card print-card overflow-hidden">
        <div className="ui-card-header">
          <h2 className="ui-card-title">Monthly Allocation Summary</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-xs">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-2 text-left font-semibold">Category</th>
                {BUDGET_MONTHS.map((month) => (
                  <th key={month.order} className="px-3 py-2 text-right font-semibold">{month.shortName}</th>
                ))}
                <th className="px-4 py-2 text-right font-semibold">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {report.categoryRows.map((row) => (
                <tr key={row.id}>
                  <td className="px-4 py-2 font-medium text-slate-950">{row.name}</td>
                  {row.monthTotals.map((amount, index) => (
                    <td key={BUDGET_MONTHS[index].order} className="px-3 py-2 text-right tabular-nums">{money(amount)}</td>
                  ))}
                  <td className="px-4 py-2 text-right font-medium tabular-nums">{money(row.monthTotal)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t border-slate-200 bg-slate-50 font-semibold">
              <tr>
                <td className="px-4 py-2">Total</td>
                {report.monthTotals.map((amount, index) => (
                  <td key={BUDGET_MONTHS[index].order} className="px-3 py-2 text-right tabular-nums">{money(amount)}</td>
                ))}
                <td className="px-4 py-2 text-right tabular-nums">{money(report.monthTotal)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <section className="ui-card print-card overflow-hidden">
        <div className="ui-card-header">
          <h2 className="ui-card-title">Budget Item Details</h2>
        </div>
        <div className="divide-y divide-slate-100">
          {report.categoryRows.map((category) => (
            <div key={category.id} className="p-4">
              <h3 className="text-xs font-semibold text-slate-950">{category.name}</h3>
              <table className="mt-2 w-full text-xs">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-3 py-2 text-left font-semibold">Item</th>
                    <th className="px-3 py-2 text-right font-semibold">Annual Amount</th>
                    <th className="px-3 py-2 text-right font-semibold">Monthly Total</th>
                    <th className="px-3 py-2 text-right font-semibold">Difference</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {category.items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-3 py-2 text-slate-800">{item.item_name}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{money(item.annual_amount)}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{money(item.monthTotal)}</td>
                      <td className={`px-3 py-2 text-right font-medium tabular-nums ${item.difference === 0 ? 'text-green-700' : 'text-amber-700'}`}>{money(item.difference)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      </section>

      <section className="ui-card print-card p-5">
        <h2 className="ui-card-title">Signatories</h2>
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          <Signature label="Prepared By" name={budget.prepared_by_name} />
          <Signature label="Recommending Approval" name={budget.recommending_approval_name} />
          <Signature label="Approved By" name={budget.approved_by_name} />
        </div>
        {budget.notes && (
          <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs leading-5 text-slate-700">
            {budget.notes}
          </div>
        )}
      </section>
    </article>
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

function Metric({ label, value, tone }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">
      <p className="text-[11px] font-semibold uppercase text-slate-500">{label}</p>
      <p className={`mt-1 truncate text-base font-semibold tabular-nums ${tone === 'warn' ? 'text-red-700' : tone === 'good' ? 'text-green-700' : 'text-slate-950'}`}>{value}</p>
    </div>
  );
}

function Signature({ label, name }) {
  return (
    <div className="text-center">
      <div className="border-t border-slate-500 pt-2">
        <p className="text-xs font-semibold uppercase text-slate-900">{name || ' '}</p>
        <p className="mt-1 text-[11px] text-slate-600">{label}</p>
      </div>
    </div>
  );
}

function ValidationSummary({ report }) {
  const checks = [
    {
      label: 'Category percentage total',
      ok: Math.round(report.percentTotal * 10000) === 10000,
      detail: `${formatPercent(report.percentTotal)} encoded`
    },
    {
      label: 'Category allocation vs item totals',
      ok: report.categoryRows.every((row) => Math.abs(row.remaining) < 0.01),
      detail: `${money(report.remaining)} remaining`
    },
    {
      label: 'Monthly totals vs annual item amounts',
      ok: report.itemDifferences.every((difference) => Math.abs(difference) < 0.01),
      detail: report.itemDifferences.some((difference) => Math.abs(difference) >= 0.01)
        ? 'Some items need monthly adjustment'
        : 'All item monthly totals match'
    }
  ];

  return (
    <div className="mt-4 grid gap-2 md:grid-cols-3">
      {checks.map((check) => (
        <div key={check.label} className={`rounded-lg border px-3 py-2 text-xs ${check.ok ? 'border-green-200 bg-green-50 text-green-800' : 'border-amber-200 bg-amber-50 text-amber-800'}`}>
          <p className="font-semibold">{check.label}</p>
          <p className="mt-0.5">{check.ok ? 'OK' : 'Needs review'} - {check.detail}</p>
        </div>
      ))}
    </div>
  );
}

function buildReport(budget) {
  const categories = budget?.categories || [];
  const categoryRows = categories.map((category) => {
    const items = (category.items || []).map((item) => {
      const monthTotal = (item.month_allocations || []).reduce((sum, allocation) => sum + Number(allocation.amount || 0), 0);
      const annual = Number(item.annual_amount || 0);

      return {
        ...item,
        monthTotal,
        difference: monthTotal - annual
      };
    });
    const allocated = Number(category.allocated_amount || 0);
    const itemTotal = items.reduce((sum, item) => sum + Number(item.annual_amount || 0), 0);
    const monthTotals = BUDGET_MONTHS.map((month) => (
      items.reduce((sum, item) => {
        const allocation = (item.month_allocations || []).find((itemMonth) => Number(itemMonth.month_order) === month.order);
        return sum + Number(allocation?.amount || 0);
      }, 0)
    ));

    return {
      id: category.id,
      name: category.name,
      percentage: Number(category.percentage || 0),
      allocated,
      itemTotal,
      remaining: allocated - itemTotal,
      itemCount: items.length,
      items,
      monthTotals,
      monthTotal: monthTotals.reduce((sum, amount) => sum + amount, 0)
    };
  });
  const totalAllocated = categoryRows.reduce((sum, row) => sum + row.allocated, 0);
  const itemTotal = categoryRows.reduce((sum, row) => sum + row.itemTotal, 0);
  const monthTotals = BUDGET_MONTHS.map((_, index) => categoryRows.reduce((sum, row) => sum + row.monthTotals[index], 0));

  return {
    categoryRows,
    totalAllocated,
    itemTotal,
    remaining: totalAllocated - itemTotal,
    itemCount: categoryRows.reduce((sum, row) => sum + row.itemCount, 0),
    percentTotal: categoryRows.reduce((sum, row) => sum + row.percentage, 0),
    monthTotals,
    monthTotal: monthTotals.reduce((sum, amount) => sum + amount, 0),
    itemDifferences: categoryRows.flatMap((row) => row.items.map((item) => item.difference))
  };
}

function formatPercent(value) {
  const percent = Number(value || 0) * 100;
  return `${Number.isInteger(percent) ? percent : percent.toFixed(2)}%`;
}

function safeFilename(value) {
  return String(value || 'budget').replace(/[^a-z0-9-]+/gi, '-').replace(/^-|-$/g, '').toLowerCase();
}
