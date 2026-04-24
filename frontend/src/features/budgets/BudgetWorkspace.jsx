import { ArrowRight, CheckCircle2, FileText, Info, Save } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { http } from '../../api/http.js';
import { createBlankBudget } from './budgetTemplate.js';
import { budgetHeaderSchema } from './budgetFormSchema.js';
import {
  buildBudgetPayload,
  computeTotalBudget,
  money,
  normalizeBudgetFromApi,
  toNumber
} from './budgetCalculations.js';

const defaultHeader = {
  school_name: 'Canumay West Elementary School',
  school_year: '2025 - 2026',
  avg_gain_per_capita: 15,
  total_enrollment: 2500,
  months_count: 10,
  prepared_by_name: 'MOISES M. MELENDEZ, III',
  recommending_approval_name: 'EDNA S. MADRID',
  approved_by_name: 'NOEL D. BAGANO',
  notes: 'Annual canteen budget prepared based on projected enrollment, monthly operations from June to March, and estimated supply and maintenance requirements for the active school year.',
  status: 'draft'
};

export function BudgetWorkspace() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);
  const [categories, setCategories] = useState(() => createBlankBudget());
  const [saveState, setSaveState] = useState({ status: 'idle', message: '', warnings: [], errors: [], duplicateId: null });
  const [loadState, setLoadState] = useState({ status: 'idle', message: '' });
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors }
  } = useForm({ defaultValues: defaultHeader });

  const header = watch();
  const totalBudget = useMemo(() => computeTotalBudget(header), [header]);

  useEffect(() => {
    if (!isEditMode) {
      let ignore = false;
      reset(defaultHeader);
      setCategories(createBlankBudget());
      setLoadState({ status: 'idle', message: '' });

      http.get('/settings')
        .then((response) => {
          if (!ignore) reset(buildHeaderFromSettings(response.data.data));
        })
        .catch(() => {
          if (!ignore) reset(defaultHeader);
        });

      return () => {
        ignore = true;
      };
    }

    let ignore = false;
    setLoadState({ status: 'loading', message: 'Loading budget setup...' });

    http.get(`/budget-years/${id}`)
      .then((response) => {
        if (ignore) return;
        const normalized = normalizeBudgetFromApi(response.data.data);
        reset(normalized.header);
        setCategories(normalized.categories.length ? normalized.categories : createBlankBudget());
        setLoadState({ status: 'ready', message: '' });
      })
      .catch(() => {
        if (!ignore) {
          setLoadState({ status: 'error', message: 'Unable to load this budget setup.' });
        }
      });

    return () => {
      ignore = true;
    };
  }, [id, isEditMode, reset]);

  async function onSubmit(values) {
    const parsed = budgetHeaderSchema.safeParse(values);
    if (!parsed.success) {
      setSaveState({
        status: 'error',
        message: 'Please fix the required fields before saving.',
        warnings: [],
        errors: parsed.error.issues
      });
      return;
    }

    setSaveState({ status: 'saving', message: 'Saving budget setup...', warnings: [], errors: [], duplicateId: null });

    try {
      const payload = buildBudgetPayload(parsed.data, categories);
      const response = isEditMode
        ? await http.put(`/budget-years/${id}`, payload)
        : await http.post('/budget-years', payload);
      const savedId = response.data.data.id;

      setSaveState({
        status: 'success',
        message: `Budget setup saved as record #${savedId}.`,
        warnings: response.data.warnings || [],
        errors: [],
        duplicateId: null
      });

      navigate(`/categories?budgetYearId=${savedId}`);
    } catch (error) {
      const data = error.response?.data;
      setSaveState({
        status: 'error',
        message: data?.message || 'Unable to save budget setup.',
        warnings: [],
        errors: data?.errors || [],
        duplicateId: data?.errors?.find((item) => item.budget_year_id)?.budget_year_id || null
      });
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
        <PageHeader
          title={isEditMode ? 'Edit Budget Setup' : 'Budget Setup'}
          description="Define the base information for the annual school budget."
        />
        <div className="flex flex-wrap gap-3">
          <button type="submit" className="btn-secondary">
            <FileText className="h-5 w-5" aria-hidden="true" />
            Save Draft
          </button>
          <button type="submit" className="btn-primary">
            Save and Continue
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </button>
          <Link to="/dashboard" className="btn-secondary">Cancel</Link>
        </div>
      </div>

      {loadState.status === 'loading' && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-medium text-blue-800">
          {loadState.message}
        </div>
      )}

      {loadState.status === 'error' && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800">
          {loadState.message}
        </div>
      )}

      <section className="ui-card">
        <div className="ui-card-header">
          <h2 className="ui-card-title">School Information</h2>
        </div>
        <div className="grid gap-3 p-3 md:grid-cols-2 xl:grid-cols-5">
          <Field label="School Name" required error={errors.school_name?.message}>
            <input className="field-input" {...register('school_name')} />
          </Field>
          <Field label="School Year" required>
            <select className="field-input" {...register('school_year')}>
              <option>2026 - 2027</option>
              <option>2025 - 2026</option>
              <option>2024 - 2025</option>
            </select>
          </Field>
          <Field label="Average Gain Per Capita" required>
            <input type="number" step="0.01" className="field-input text-right" {...register('avg_gain_per_capita')} />
          </Field>
          <Field label="Total Enrollment" required>
            <input type="number" className="field-input text-right" {...register('total_enrollment')} />
          </Field>
          <Field label="Months Count" required>
            <select className="field-input" {...register('months_count')}>
              <option value="10">10</option>
              <option value="12">12</option>
            </select>
          </Field>
        </div>
        <p className="px-3 pb-3 text-xs text-slate-600">These base inputs will be used to compute the total annual budget.</p>
      </section>

      <section className="ui-card p-3">
        <h2 className="ui-card-title">Computed Budget</h2>
        <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div className="grid items-center gap-4 text-center md:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1.3fr]">
            <FormulaTerm label="Average Gain Per Capita" value={money(header.avg_gain_per_capita)} />
            <MathMark value="x" />
            <FormulaTerm label="Enrollment" value={Number(toNumber(header.total_enrollment)).toLocaleString()} />
            <MathMark value="x" />
            <FormulaTerm label="Months Count" value={String(header.months_count || 0)} />
            <MathMark value="=" />
            <div>
              <p className="text-sm font-medium text-slate-600">Total Budget</p>
              <p className="mt-0.5 text-lg font-semibold text-blue-700">{money(totalBudget)}</p>
              <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-green-700">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Auto-computed from base inputs
              </p>
            </div>
          </div>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-600">
          <Info className="h-4 w-4 text-blue-700" aria-hidden="true" />
          <span>Formula: Average Gain Per Capita x Enrollment x Months Count</span>
        </div>
        <p className="mt-1 text-center text-sm font-semibold text-blue-700">
          {money(header.avg_gain_per_capita)} x {Number(toNumber(header.total_enrollment)).toLocaleString()} x {header.months_count || 0} = {money(totalBudget)}
        </p>
      </section>

      <section className="ui-card">
        <div className="ui-card-header">
          <h2 className="ui-card-title">Signatories</h2>
        </div>
        <div className="grid gap-3 p-3 md:grid-cols-3">
          <Field label="Prepared By" required helper="School Canteen Manager">
            <input className="field-input" {...register('prepared_by_name')} />
          </Field>
          <Field label="Recommending Approval" required helper="School Principal">
            <input className="field-input" {...register('recommending_approval_name')} />
          </Field>
          <Field label="Approved By" required helper="Schools Division Superintendent">
            <input className="field-input" {...register('approved_by_name')} />
          </Field>
        </div>
      </section>

      <section className="ui-card">
        <div className="ui-card-header">
          <h2 className="ui-card-title">Notes / Remarks</h2>
        </div>
        <div className="p-3">
          <textarea className="min-h-20 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-950 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" {...register('notes')} />
          <p className="mt-2 text-sm text-slate-500">Add any additional notes or remarks related to this budget setup.</p>
        </div>
      </section>

      {saveState.message && <StatusPanel state={saveState} />}

      <section className="sticky bottom-3 z-20 rounded-lg border border-slate-200 bg-white/95 px-3 py-2 shadow-xl backdrop-blur">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <p className="flex items-center gap-2 text-xs font-medium text-blue-700">
            <Info className="h-4 w-4" aria-hidden="true" />
            All changes are saved manually. Review values before proceeding to categories.
          </p>
          <div className="flex flex-wrap gap-3">
            <button type="submit" className="btn-secondary">
              <Save className="h-5 w-5" aria-hidden="true" />
              Save Draft
            </button>
            <button type="submit" className="btn-primary">
              Save and Manage Categories
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
            <Link to="/dashboard" className="btn-secondary">Cancel</Link>
          </div>
        </div>
      </section>
    </form>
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

function Field({ label, required, helper, error, children }) {
  return (
    <label>
      <span className="field-label">{label} {required && <span className="text-red-600">*</span>}</span>
      {children}
      {helper && <span className="mt-1 block text-sm italic text-slate-500">{helper}</span>}
      {error && <span className="mt-1 block text-sm font-medium text-red-700">{error}</span>}
    </label>
  );
}

function FormulaTerm({ label, value }) {
  return (
    <div>
      <p className="text-sm font-medium text-slate-600">{label}</p>
      <p className="mt-0.5 text-base font-semibold tabular-nums text-blue-700">{value}</p>
    </div>
  );
}

function MathMark({ value }) {
  return <div className="text-base font-light text-slate-500">{value}</div>;
}

function buildHeaderFromSettings(settings = {}) {
  return {
    ...defaultHeader,
    school_name: settings.school_name || defaultHeader.school_name,
    school_year: settings.default_school_year || defaultHeader.school_year,
    avg_gain_per_capita: settings.default_avg_gain_per_capita || defaultHeader.avg_gain_per_capita,
    months_count: settings.default_months_count || defaultHeader.months_count,
    prepared_by_name: settings.prepared_by_name || defaultHeader.prepared_by_name,
    recommending_approval_name: settings.recommending_approval_name || defaultHeader.recommending_approval_name,
    approved_by_name: settings.approved_by_name || defaultHeader.approved_by_name
  };
}

function StatusPanel({ state }) {
  const tone = state.status === 'success'
    ? 'border-green-200 bg-green-50 text-green-900'
    : state.status === 'error'
      ? 'border-red-200 bg-red-50 text-red-900'
      : 'border-slate-200 bg-white text-slate-700';

  return (
    <div className={`rounded-xl border p-4 text-sm shadow-sm ${tone}`}>
      <p className="font-semibold">{state.message}</p>
      {state.errors.length > 0 && (
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {state.errors.map((error, index) => <li key={index}>{error.message}</li>)}
        </ul>
      )}
      {state.duplicateId && (
        <Link
          to={`/budgets/${state.duplicateId}/edit`}
          className="mt-3 inline-flex text-xs font-semibold text-blue-700 underline"
        >
          Open existing budget setup
        </Link>
      )}
      {state.warnings.length > 0 && (
        <ul className="mt-2 list-disc space-y-1 pl-5 text-amber-800">
          {state.warnings.map((warning, index) => <li key={index}>{warning.message}</li>)}
        </ul>
      )}
    </div>
  );
}
