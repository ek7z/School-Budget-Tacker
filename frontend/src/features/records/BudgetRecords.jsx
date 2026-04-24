import { Archive, Download, Eye, FilePlus2, Pencil, RefreshCw, Search, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { http } from '../../api/http.js';
import { money } from '../budgets/budgetCalculations.js';

const statusOptions = [
  { value: '', label: 'All Status' },
  { value: 'draft', label: 'Draft' },
  { value: 'active', label: 'Active' },
  { value: 'closed', label: 'Closed' },
  { value: 'archived', label: 'Archived' }
];

const sortOptions = [
  { value: 'updated_desc', label: 'Last Updated' },
  { value: 'updated_asc', label: 'Oldest Updated' },
  { value: 'school_year_desc', label: 'School Year: Newest' },
  { value: 'school_year_asc', label: 'School Year: Oldest' },
  { value: 'budget_desc', label: 'Budget: High to Low' },
  { value: 'budget_asc', label: 'Budget: Low to High' }
];

export function BudgetRecords() {
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('updated_desc');

  const filters = useMemo(() => ({
    search: search.trim(),
    status: statusFilter,
    sort: sortBy
  }), [search, statusFilter, sortBy]);

  useEffect(() => {
    let ignore = false;
    const timer = window.setTimeout(() => {
      loadRecords(filters, ignore);
    }, 250);

    return () => {
      ignore = true;
      window.clearTimeout(timer);
    };
  }, [filters]);

  async function loadRecords(activeFilters = filters, ignore = false) {
    try {
      setStatus('loading');
      const response = await http.get('/budget-years', {
        params: compactParams(activeFilters)
      });
      if (!ignore) {
        setRows(response.data.data || []);
        setStatus('ready');
      }
    } catch (error) {
      if (!ignore) {
        setRows([]);
        setStatus(error.response ? 'error' : 'offline');
        setMessage(error.response?.data?.message || 'Backend is not reachable.');
      }
    }
  }

  async function archiveRecord(id) {
    if (!id) return;
    const confirmed = window.confirm('Archive this budget record?');
    if (!confirmed) return;

    try {
      await http.patch(`/budget-years/${id}/status`, { status: 'archived' });
      setMessage('Budget record archived.');
      await loadRecords();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to archive budget record.');
    }
  }

  async function deleteRecord(id) {
    if (!id) return;
    const confirmed = window.confirm('Delete this budget record? This will also delete its categories, items, and monthly allocations.');
    if (!confirmed) return;

    try {
      await http.delete(`/budget-years/${id}`);
      setMessage('Budget record deleted.');
      await loadRecords();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to delete budget record.');
    }
  }

  function resetFilters() {
    setSearch('');
    setStatusFilter('');
    setSortBy('updated_desc');
    setMessage('');
  }

  function exportVisibleRows() {
    if (rows.length === 0) {
      setMessage('No records to export.');
      return;
    }

    const csvRows = [
      ['School Year', 'School Name', 'Average Gain', 'Enrollment', 'Total Budget', 'Status', 'Last Updated'],
      ...tableRows.map((row) => [
        row.schoolYear,
        row.schoolName,
        row.avgGain,
        row.enrollment,
        row.totalBudget,
        row.status,
        row.updated
      ])
    ];
    const csv = csvRows.map((row) => row.map(csvCell).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'budget-records.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  const tableRows = rows.map((row) => ({
    id: row.id,
    schoolYear: row.school_year,
    schoolName: row.school_name,
    avgGain: Number(row.avg_gain_per_capita || 0),
    enrollment: Number(row.total_enrollment || 0),
    totalBudget: Number(row.total_budget || 0),
    status: row.status || 'draft',
    updated: formatDate(row.updated_at)
  }));

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
        <PageHeader title="Budget Records" description="Manage annual school budget preparation records." />
        <div className="flex flex-wrap gap-2">
          <Link to="/budgets/new" className="btn-primary">
            <FilePlus2 className="h-4 w-4" aria-hidden="true" />
            New Budget Record
          </Link>
          <button type="button" className="btn-secondary" onClick={exportVisibleRows}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Export List
          </button>
        </div>
      </div>

      <section className="ui-card p-3">
        <div className="grid gap-2.5 xl:grid-cols-[1.3fr_0.75fr_0.9fr_auto]">
          <label className="flex h-8 items-center gap-2 rounded-md border border-slate-200 px-3 text-slate-500">
            <Search className="h-4 w-4" aria-hidden="true" />
            <input
              className="w-full border-0 bg-transparent text-xs outline-none placeholder:text-slate-400"
              placeholder="Search school year or school name..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <select className="field-input mt-0" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            {statusOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
          <select className="field-input mt-0" value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
            {sortOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
          <button type="button" className="btn-secondary" onClick={resetFilters}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Reset
          </button>
        </div>
      </section>

      {message && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-medium text-blue-800">
          {message}
        </div>
      )}

      {status === 'offline' && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
          API is not reachable. Start the backend to load saved records.
        </div>
      )}

      <section className="ui-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5">
          <h2 className="ui-card-title">Budget Records List</h2>
          <p className="text-xs text-slate-600">
            {status === 'loading' ? 'Loading...' : `Showing ${tableRows.length} record${tableRows.length === 1 ? '' : 's'}`}
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-xs">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-2.5 text-left font-semibold">School Year</th>
                <th className="px-4 py-2.5 text-left font-semibold">School Name</th>
                <th className="px-4 py-2.5 text-right font-semibold">Average Gain</th>
                <th className="px-4 py-2.5 text-right font-semibold">Enrollment</th>
                <th className="px-4 py-2.5 text-right font-semibold">Total Budget</th>
                <th className="px-4 py-2.5 text-left font-semibold">Status</th>
                <th className="px-4 py-2.5 text-left font-semibold">Last Updated</th>
                <th className="px-4 py-2.5 text-center font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tableRows.map((row) => (
                <tr key={row.id} className="bg-white">
                  <td className="px-4 py-2 font-medium text-slate-950">{row.schoolYear}</td>
                  <td className="max-w-64 px-4 py-2 text-slate-700">{row.schoolName}</td>
                  <td className="px-4 py-2 text-right tabular-nums">{money(row.avgGain)}</td>
                  <td className="px-4 py-2 text-right tabular-nums">{row.enrollment.toLocaleString()}</td>
                  <td className="px-4 py-2 text-right font-medium tabular-nums">{money(row.totalBudget)}</td>
                  <td className="px-4 py-2"><StatusBadge status={row.status} /></td>
                  <td className="px-4 py-2 text-slate-600">{row.updated}</td>
                  <td className="px-4 py-2">
                    <div className="flex justify-center gap-1.5">
                      <ActionLink to={`/budget-records/${row.id}`} icon={Eye} label="View" />
                      <ActionLink to={`/budgets/${row.id}/edit`} icon={Pencil} label="Edit" />
                      <Action icon={Archive} label="Archive" neutral onClick={() => archiveRecord(row.id)} disabled={row.status === 'archived'} />
                      <Action icon={Trash2} label="Delete" danger onClick={() => deleteRecord(row.id)} />
                    </div>
                  </td>
                </tr>
              ))}
              {tableRows.length === 0 && status !== 'loading' && (
                <tr>
                  <td colSpan="8" className="px-4 py-8 text-center text-sm text-slate-500">
                    No budget records found.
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

function Action({ icon: Icon, label, danger, neutral, onClick, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex h-7 items-center gap-1 rounded-md border px-2 text-[11px] font-semibold ${
        danger
          ? 'border-red-200 text-red-700 hover:bg-red-50'
          : neutral
            ? 'border-slate-300 text-slate-700 hover:bg-slate-50'
            : 'border-blue-200 text-blue-700 hover:bg-blue-50'
      } disabled:cursor-not-allowed disabled:opacity-50`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </button>
  );
}

function ActionLink({ to, icon: Icon, label }) {
  return (
    <Link
      to={to}
      className="inline-flex h-7 items-center gap-1 rounded-md border border-blue-200 px-2 text-[11px] font-semibold text-blue-700 hover:bg-blue-50"
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </Link>
  );
}

export function StatusBadge({ status }) {
  const key = String(status || '').toLowerCase();
  const cls = key === 'active'
    ? 'bg-green-100 text-green-800'
    : key === 'draft'
      ? 'bg-blue-100 text-blue-800'
      : key === 'archived'
        ? 'bg-slate-100 text-slate-700'
        : 'bg-amber-100 text-amber-800';

  return <span className={`rounded-md px-2.5 py-1 text-[11px] font-semibold capitalize ${cls}`}>{key || 'draft'}</span>;
}

function compactParams(params) {
  return Object.fromEntries(Object.entries(params).filter(([, value]) => value !== ''));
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

function csvCell(value) {
  const text = String(value ?? '');
  return `"${text.replaceAll('"', '""')}"`;
}
