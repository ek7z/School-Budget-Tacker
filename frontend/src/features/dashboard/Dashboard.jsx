import {
  ArrowRight,
  CalendarDays,
  FilePlus2,
  Folder,
  Grid3X3,
  ListChecks,
  PhilippinePeso,
  WalletCards
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { http } from '../../api/http.js';
import { MonthlyBarChart } from '../../components/charts/MonthlyBarChart.jsx';
import { money } from '../budgets/budgetCalculations.js';
import { StatusBadge } from '../records/BudgetRecords.jsx';

const monthLabels = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];

export function Dashboard() {
  const [records, setRecords] = useState([]);
  const [selectedBudgetId, setSelectedBudgetId] = useState('');
  const [activeBudget, setActiveBudget] = useState(null);
  const [loadState, setLoadState] = useState('loading');

  useEffect(() => {
    let ignore = false;

    async function loadDashboard() {
      try {
        setLoadState('loading');
        const recordsResponse = await http.get('/budget-years', { params: { sort: 'updated_desc' } });
        const loadedRecords = recordsResponse.data.data || [];
        const selected = loadedRecords.find((record) => String(record.status).toLowerCase() === 'active') || loadedRecords[0];
        const detailResponse = selected ? await http.get(`/budget-years/${selected.id}`) : null;

        if (!ignore) {
          setRecords(loadedRecords);
          setSelectedBudgetId(selected?.id ? String(selected.id) : '');
          setActiveBudget(detailResponse?.data?.data || null);
          setLoadState('ready');
        }
      } catch {
        if (!ignore) {
          setRecords([]);
          setActiveBudget(null);
          setLoadState('error');
        }
      }
    }

    loadDashboard();

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    if (!selectedBudgetId) {
      setActiveBudget(null);
      return;
    }

    let ignore = false;

    async function loadSelectedBudget() {
      try {
        setLoadState('loading');
        const response = await http.get(`/budget-years/${selectedBudgetId}`);
        if (!ignore) {
          setActiveBudget(response.data.data);
          setLoadState('ready');
        }
      } catch {
        if (!ignore) {
          setActiveBudget(null);
          setLoadState('error');
        }
      }
    }

    loadSelectedBudget();

    return () => {
      ignore = true;
    };
  }, [selectedBudgetId]);

  const dashboardData = useMemo(() => buildDashboardData(activeBudget), [activeBudget]);
  const recentRecords = records.slice(0, 3);

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
        <PageHeader
          title="Dashboard"
          description={activeBudget ? `${activeBudget.school_name} - ${activeBudget.school_year}` : 'Select a budget record to view dashboard totals.'}
        />
        <div className="flex flex-wrap gap-2">
          <select
            className="field-input mt-0 w-80"
            value={selectedBudgetId}
            onChange={(event) => setSelectedBudgetId(event.target.value)}
          >
            <option value="">Select school budget</option>
            {records.map((record) => (
              <option key={record.id} value={record.id}>
                {record.school_name} - {record.school_year}
              </option>
            ))}
          </select>
          {activeBudget && (
            <Link to={`/budget-records/${activeBudget.id}`} className="btn-secondary">
              View Record
            </Link>
          )}
        </div>
      </div>

      {loadState === 'error' && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
          API is not reachable. Start the backend to load dashboard totals.
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
        <Metric icon={WalletCards} label="Total Annual Budget" value={money(dashboardData.totalBudget)} sub="100% of plan" tint="blue" />
        <Metric icon={PhilippinePeso} label="Total Allocated" value={money(dashboardData.totalAllocated)} sub={`${dashboardData.allocatedPercent}% of budget`} tint="green" />
        <Metric icon={WalletCards} label="Remaining Balance" value={money(dashboardData.remaining)} sub={`${dashboardData.remainingPercent}% remaining`} tint="green" />
        <Metric icon={Folder} label="Total Categories" value={dashboardData.categoryCount} sub="Active" tint="purple" />
        <Metric icon={ListChecks} label="Total Budget Items" value={dashboardData.itemCount} sub="Across categories" tint="amber" />
        <Metric icon={CalendarDays} label="Selected School Year" value={activeBudget?.school_year || 'No record'} sub={activeBudget?.school_name || 'No school selected'} tint="blue" />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_0.62fr]">
        <section className="ui-card overflow-hidden">
          <div className="ui-card-header">
            <h2 className="ui-card-title">Budget Allocation Overview</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-[11px]">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-3 py-1.5 text-left font-semibold">Category</th>
                  <th className="px-3 py-1.5 text-right font-semibold">Allocated</th>
                  <th className="px-3 py-1.5 text-right font-semibold">Used</th>
                  <th className="px-3 py-1.5 text-right font-semibold">Remaining</th>
                  <th className="px-3 py-1.5 text-right font-semibold">Utilization</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {dashboardData.allocationRows.map((row) => (
                  <tr key={row.category}>
                    <td className="px-3 py-1.5 font-medium text-slate-900">{row.category}</td>
                    <td className="px-3 py-1.5 text-right tabular-nums">{money(row.allocated)}</td>
                    <td className="px-3 py-1.5 text-right tabular-nums">{money(row.used)}</td>
                    <td className={`px-3 py-1.5 text-right font-medium tabular-nums ${row.remaining < 0 ? 'text-red-700' : 'text-green-700'}`}>{money(row.remaining)}</td>
                    <td className="px-3 py-1.5">
                      <div className="flex items-center justify-end gap-3">
                        <div className="h-2 w-28 overflow-hidden rounded-full bg-slate-200">
                          <div className={`h-full rounded-full ${row.utilization >= 90 ? 'bg-red-500' : row.utilization >= 80 ? 'bg-amber-500' : 'bg-green-600'}`} style={{ width: `${Math.min(row.utilization, 100)}%` }} />
                        </div>
                        <span className="w-10 text-right tabular-nums">{row.utilization}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
                {dashboardData.allocationRows.length === 0 && (
                  <tr>
                    <td colSpan="5" className="px-4 py-8 text-center text-sm text-slate-500">No budget categories yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="ui-card p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="ui-card-title">Monthly Budget Snapshot</h2>
            <select className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700">
              <option>Used Amount</option>
            </select>
          </div>
          <div className="h-44">
            <MonthlyBarChart labels={monthLabels} values={dashboardData.monthlyValues} />
          </div>
        </section>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_0.62fr]">
        <section className="ui-card overflow-hidden">
          <div className="ui-card-header">
            <h2 className="ui-card-title">Recent Budget Records</h2>
          </div>
          <table className="w-full text-xs">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-2 text-left font-semibold">School Year</th>
                <th className="px-4 py-2 text-left font-semibold">School Name</th>
                <th className="px-4 py-2 text-right font-semibold">Total Budget</th>
                <th className="px-4 py-2 text-left font-semibold">Status</th>
                <th className="px-4 py-2 text-left font-semibold">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentRecords.map((record) => (
                <tr key={record.id}>
                  <td className="px-4 py-2 font-medium">{record.school_year}</td>
                  <td className="px-4 py-2 text-slate-600">{record.school_name}</td>
                  <td className="px-4 py-2 text-right tabular-nums">{money(record.total_budget)}</td>
                  <td className="px-4 py-2"><StatusBadge status={record.status} /></td>
                  <td className="px-4 py-2 text-slate-600">{formatDate(record.updated_at)}</td>
                </tr>
              ))}
              {recentRecords.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-4 py-8 text-center text-sm text-slate-500">No budget records yet.</td>
                </tr>
              )}
            </tbody>
          </table>
          <div className="border-t border-slate-100 px-5 py-3 text-center">
            <Link to="/budget-records" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700">
              View all records <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>

        <section className="ui-card p-3">
          <h2 className="ui-card-title">Quick Actions</h2>
          <div className="mt-4 space-y-3">
            <QuickAction to="/budgets/new" label="Create Budget Record" primary />
            <QuickAction to={activeBudget ? `/categories?budgetYearId=${activeBudget.id}` : '/categories'} label="Manage Categories" />
            <QuickAction to="/budgets/new" label="Add Item" />
            <QuickAction to="/worksheets" label="Open Worksheet" />
            <QuickAction to="/reports" label="Print Summary" />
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
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-700">{label}</p>
          <p className="truncate text-base font-semibold tabular-nums text-slate-950">{value}</p>
          <p className="mt-0.5 text-xs text-blue-700">{sub}</p>
        </div>
      </div>
    </div>
  );
}

function QuickAction({ to, label, primary }) {
  return (
    <Link
      to={to}
      className={`flex h-8 items-center justify-between rounded-md border px-3 text-xs font-semibold transition ${
        primary
          ? 'border-blue-700 bg-blue-700 text-white hover:bg-blue-800'
          : 'border-slate-200 bg-white text-blue-700 hover:border-blue-200 hover:bg-blue-50'
      }`}
    >
      <span>{label}</span>
      <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </Link>
  );
}

function buildDashboardData(budget) {
  const categories = budget?.categories || [];
  const totalBudget = Number(budget?.total_budget || 0);
  const allocationRows = categories.map((category) => {
    const allocated = Number(category.allocated_amount || 0);
    const used = (category.items || []).reduce((sum, item) => sum + Number(item.annual_amount || 0), 0);
    const utilization = allocated > 0 ? Math.round((used / allocated) * 100) : 0;

    return {
      category: category.name,
      allocated,
      used,
      remaining: allocated - used,
      utilization
    };
  });
  const monthlyValues = Array.from({ length: 10 }, (_, index) => (
    categories.reduce((categorySum, category) => (
      categorySum + (category.items || []).reduce((itemSum, item) => {
        const allocation = (item.month_allocations || []).find((month) => Number(month.month_order) === index + 1);
        return itemSum + Number(allocation?.amount || 0);
      }, 0)
    ), 0)
  ));
  const totalAllocated = allocationRows.reduce((sum, row) => sum + row.allocated, 0);
  const usedTotal = allocationRows.reduce((sum, row) => sum + row.used, 0);
  const remaining = totalAllocated - usedTotal;

  return {
    totalBudget,
    totalAllocated,
    remaining,
    allocatedPercent: totalBudget > 0 ? Math.round((totalAllocated / totalBudget) * 100) : 0,
    remainingPercent: totalBudget > 0 ? Math.round((remaining / totalBudget) * 100) : 0,
    categoryCount: categories.length,
    itemCount: categories.reduce((sum, category) => sum + (category.items || []).length, 0),
    allocationRows,
    monthlyValues
  };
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
