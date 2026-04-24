import { ArrowLeft, Edit3, Grid3X3, Printer, WalletCards } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { http } from '../../api/http.js';
import { money } from '../budgets/budgetCalculations.js';
import { StatusBadge } from './BudgetRecords.jsx';

export function BudgetRecordDetails() {
  const { id } = useParams();
  const [budget, setBudget] = useState(null);
  const [loadState, setLoadState] = useState({ status: 'loading', message: '' });

  useEffect(() => {
    let ignore = false;

    async function loadRecord() {
      try {
        setLoadState({ status: 'loading', message: '' });
        const response = await http.get(`/budget-years/${id}`);
        if (!ignore) {
          setBudget(response.data.data);
          setLoadState({ status: 'ready', message: '' });
        }
      } catch (error) {
        if (!ignore) {
          setBudget(null);
          setLoadState({
            status: 'error',
            message: error.response?.data?.message || 'Unable to load this budget record.'
          });
        }
      }
    }

    loadRecord();

    return () => {
      ignore = true;
    };
  }, [id]);

  const summary = useMemo(() => {
    const categories = budget?.categories || [];
    const totalAllocated = categories.reduce((sum, category) => sum + Number(category.allocated_amount || 0), 0);
    const itemTotal = categories.reduce((sum, category) => (
      sum + (category.items || []).reduce((itemSum, item) => itemSum + Number(item.annual_amount || 0), 0)
    ), 0);

    return {
      categoryCount: categories.length,
      itemCount: categories.reduce((sum, category) => sum + (category.items || []).length, 0),
      totalAllocated,
      itemTotal,
      remaining: totalAllocated - itemTotal
    };
  }, [budget]);

  if (loadState.status === 'loading') {
    return <div className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-medium text-blue-800">Loading budget record...</div>;
  }

  if (loadState.status === 'error') {
    return <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800">{loadState.message}</div>;
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <Link to="/budget-records" className="inline-flex h-7 items-center gap-1 rounded-md border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back
            </Link>
            <StatusBadge status={budget.status} />
          </div>
          <h1 className="text-xl font-semibold text-slate-950">{budget.school_year}</h1>
          <p className="mt-0.5 text-xs text-slate-600">{budget.school_name}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to={`/budgets/${budget.id}/edit`} className="btn-secondary">
            <Edit3 className="h-4 w-4" aria-hidden="true" />
            Edit Setup
          </Link>
          <Link to={`/categories?budgetYearId=${budget.id}`} className="btn-primary">
            <Grid3X3 className="h-4 w-4" aria-hidden="true" />
            Manage Categories
          </Link>
          <button type="button" className="btn-secondary" onClick={() => window.print()}>
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print
          </button>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        <Metric label="Total Budget" value={money(budget.total_budget)} sub="Computed annual fund" />
        <Metric label="Average Gain" value={money(budget.avg_gain_per_capita)} sub="Per capita" />
        <Metric label="Enrollment" value={Number(budget.total_enrollment || 0).toLocaleString()} sub="Learners" />
        <Metric label="Months Count" value={budget.months_count} sub="June to March" />
        <Metric label="Remaining" value={money(summary.remaining)} sub={`${summary.categoryCount} categories`} />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_330px]">
        <section className="ui-card overflow-hidden">
          <div className="ui-card-header">
            <h2 className="ui-card-title">Category Summary</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-xs">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-2.5 text-left font-semibold">Category</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Percentage</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Allocated</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Item Total</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Remaining</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Items</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(budget.categories || []).map((category) => {
                  const itemTotal = (category.items || []).reduce((sum, item) => sum + Number(item.annual_amount || 0), 0);
                  const allocated = Number(category.allocated_amount || 0);
                  const remaining = allocated - itemTotal;

                  return (
                    <tr key={category.id} className={remaining < 0 ? 'bg-red-50/70' : 'bg-white'}>
                      <td className="px-4 py-2 font-medium text-slate-950">{category.name}</td>
                      <td className="px-4 py-2 text-right tabular-nums">{Math.round(Number(category.percentage || 0) * 100)}%</td>
                      <td className="px-4 py-2 text-right tabular-nums">{money(allocated)}</td>
                      <td className="px-4 py-2 text-right tabular-nums">{money(itemTotal)}</td>
                      <td className={`px-4 py-2 text-right font-medium tabular-nums ${remaining < 0 ? 'text-red-700' : 'text-green-700'}`}>{money(remaining)}</td>
                      <td className="px-4 py-2 text-right tabular-nums">{(category.items || []).length}</td>
                    </tr>
                  );
                })}
                {(budget.categories || []).length === 0 && (
                  <tr>
                    <td colSpan="6" className="px-4 py-8 text-center text-sm text-slate-500">No categories yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="space-y-4">
          <section className="ui-card p-4">
            <div className="mb-3 flex items-center gap-2">
              <WalletCards className="h-4 w-4 text-blue-700" aria-hidden="true" />
              <h2 className="ui-card-title">Record Details</h2>
            </div>
            <Detail label="Prepared By" value={budget.prepared_by_name || 'Not set'} />
            <Detail label="Recommending Approval" value={budget.recommending_approval_name || 'Not set'} />
            <Detail label="Approved By" value={budget.approved_by_name || 'Not set'} />
            <Detail label="Last Updated" value={formatDate(budget.updated_at)} />
            <Detail label="Item Count" value={summary.itemCount} />
          </section>

          <section className="ui-card p-4">
            <h2 className="ui-card-title">Notes</h2>
            <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-slate-600">
              {budget.notes || 'No notes added.'}
            </p>
          </section>
        </aside>
      </div>
    </section>
  );
}

function Metric({ label, value, sub }) {
  return (
    <div className="ui-card p-3">
      <p className="text-xs font-medium text-slate-600">{label}</p>
      <p className="mt-1 truncate text-base font-semibold tabular-nums text-slate-950">{value}</p>
      <p className="mt-0.5 text-xs text-blue-700">{sub}</p>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div className="border-b border-slate-100 py-2 last:border-0">
      <p className="text-[11px] font-semibold uppercase text-slate-500">{label}</p>
      <p className="mt-0.5 text-xs font-medium text-slate-900">{value}</p>
    </div>
  );
}

function formatDate(value) {
  if (!value) return 'Recently';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Recently';
  return date.toLocaleDateString('en-PH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}
