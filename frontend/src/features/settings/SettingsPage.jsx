import { Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { http } from '../../api/http.js';

const emptySettings = {
  school_name: '',
  school_address: '',
  division_name: '',
  default_school_year: '',
  default_avg_gain_per_capita: 15,
  default_months_count: 10,
  prepared_by_name: '',
  recommending_approval_name: '',
  approved_by_name: ''
};

export function SettingsPage() {
  const [form, setForm] = useState(emptySettings);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState([]);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    let ignore = false;

    async function loadSettings() {
      try {
        const response = await http.get('/settings');
        if (!ignore) {
          setForm({ ...emptySettings, ...response.data.data });
          setStatus('ready');
        }
      } catch {
        if (!ignore) {
          setStatus('error');
          setMessage('Unable to load settings.');
        }
      }
    }

    loadSettings();

    return () => {
      ignore = true;
    };
  }, []);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function saveSettings(event) {
    event.preventDefault();
    setMessage('');
    setErrors([]);

    try {
      const response = await http.put('/settings', form);
      setForm({ ...emptySettings, ...response.data.data });
      setMessage('Settings saved.');
      setStatus('ready');
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to save settings.');
      setErrors(error.response?.data?.errors || []);
    }
  }

  return (
    <section className="space-y-4">
      <PageHeader title="Settings" description="Manage school defaults, signatories, and budget setup presets." />

      {message && (
        <div className={`rounded-lg border px-3 py-2 text-xs font-medium ${status === 'error' || errors.length ? 'border-red-200 bg-red-50 text-red-800' : 'border-blue-200 bg-blue-50 text-blue-800'}`}>
          {message}
          {errors.length > 0 && (
            <ul className="mt-1 list-disc pl-4">
              {errors.map((error, index) => <li key={index}>{error.message}</li>)}
            </ul>
          )}
        </div>
      )}

      <form className="space-y-4" onSubmit={saveSettings}>
        <section className="ui-card overflow-hidden">
          <div className="ui-card-header">
            <h2 className="ui-card-title">School Profile</h2>
          </div>
          <div className="grid gap-3 p-4 md:grid-cols-2">
            <Field label="School Name" required>
              <input className="field-input" value={form.school_name || ''} onChange={(event) => updateField('school_name', event.target.value)} />
            </Field>
            <Field label="Division Name">
              <input className="field-input" value={form.division_name || ''} onChange={(event) => updateField('division_name', event.target.value)} />
            </Field>
            <Field label="School Address">
              <input className="field-input" value={form.school_address || ''} onChange={(event) => updateField('school_address', event.target.value)} />
            </Field>
            <Field label="Default School Year">
              <input className="field-input" value={form.default_school_year || ''} onChange={(event) => updateField('default_school_year', event.target.value)} />
            </Field>
          </div>
        </section>

        <section className="ui-card overflow-hidden">
          <div className="ui-card-header">
            <h2 className="ui-card-title">Budget Defaults</h2>
          </div>
          <div className="grid gap-3 p-4 md:grid-cols-2">
            <Field label="Average Gain Per Capita" required>
              <input className="field-input text-right" value={form.default_avg_gain_per_capita || ''} onChange={(event) => updateField('default_avg_gain_per_capita', event.target.value)} />
            </Field>
            <Field label="Months Count" required>
              <input className="field-input text-right" value={form.default_months_count || ''} onChange={(event) => updateField('default_months_count', event.target.value)} />
            </Field>
          </div>
        </section>

        <section className="ui-card overflow-hidden">
          <div className="ui-card-header">
            <h2 className="ui-card-title">Default Signatories</h2>
          </div>
          <div className="grid gap-3 p-4 md:grid-cols-3">
            <Field label="Prepared By">
              <input className="field-input" value={form.prepared_by_name || ''} onChange={(event) => updateField('prepared_by_name', event.target.value)} />
            </Field>
            <Field label="Recommending Approval">
              <input className="field-input" value={form.recommending_approval_name || ''} onChange={(event) => updateField('recommending_approval_name', event.target.value)} />
            </Field>
            <Field label="Approved By">
              <input className="field-input" value={form.approved_by_name || ''} onChange={(event) => updateField('approved_by_name', event.target.value)} />
            </Field>
          </div>
        </section>

        <div className="flex justify-end">
          <button type="submit" className="btn-primary">
            <Save className="h-4 w-4" aria-hidden="true" />
            Save Settings
          </button>
        </div>
      </form>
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

function Field({ label, required, children }) {
  return (
    <label>
      <span className="field-label">{label} {required && <span className="text-red-600">*</span>}</span>
      {children}
    </label>
  );
}
