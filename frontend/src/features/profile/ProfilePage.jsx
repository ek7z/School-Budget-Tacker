import { Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { http } from '../../api/http.js';
import { useAuth } from '../../auth/AuthContext.jsx';

export function ProfilePage() {
  const auth = useAuth();
  const [profileForm, setProfileForm] = useState({ name: '', email: '' });
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  });
  const [profileMessage, setProfileMessage] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');

  useEffect(() => {
    setProfileForm({
      name: auth.user?.name || '',
      email: auth.user?.email || ''
    });
  }, [auth.user]);

  async function saveProfile(event) {
    event.preventDefault();
    setProfileMessage('');

    try {
      await http.put('/auth/me', profileForm);
      await auth.refreshUser();
      setProfileMessage('Profile updated.');
    } catch (error) {
      setProfileMessage(error.response?.data?.message || 'Unable to update profile.');
    }
  }

  async function changePassword(event) {
    event.preventDefault();
    setPasswordMessage('');

    try {
      await http.put('/auth/password', passwordForm);
      setPasswordForm({
        current_password: '',
        new_password: '',
        confirm_password: ''
      });
      setPasswordMessage('Password changed.');
    } catch (error) {
      const errors = error.response?.data?.errors || [];
      setPasswordMessage(errors[0]?.message || error.response?.data?.message || 'Unable to change password.');
    }
  }

  return (
    <section className="space-y-4">
      <PageHeader title="Profile" description="Update your account details and password." />

      <div className="grid gap-4 xl:grid-cols-2">
        <form className="ui-card overflow-hidden" onSubmit={saveProfile}>
          <div className="ui-card-header">
            <h2 className="ui-card-title">Account Details</h2>
          </div>
          <div className="space-y-3 p-4">
            <Field label="Name" required>
              <input className="field-input" value={profileForm.name} onChange={(event) => setProfileForm((current) => ({ ...current, name: event.target.value }))} />
            </Field>
            <Field label="Email" required>
              <input className="field-input" type="email" value={profileForm.email} onChange={(event) => setProfileForm((current) => ({ ...current, email: event.target.value }))} />
            </Field>
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
              Role: <span className="font-semibold capitalize text-slate-900">{auth.user?.role || 'admin'}</span>
            </div>
            {profileMessage && <Message text={profileMessage} />}
            <div className="flex justify-end">
              <button type="submit" className="btn-primary">
                <Save className="h-4 w-4" aria-hidden="true" />
                Save Profile
              </button>
            </div>
          </div>
        </form>

        <form className="ui-card overflow-hidden" onSubmit={changePassword}>
          <div className="ui-card-header">
            <h2 className="ui-card-title">Change Password</h2>
          </div>
          <div className="space-y-3 p-4">
            <Field label="Current Password" required>
              <input className="field-input" type="password" value={passwordForm.current_password} onChange={(event) => setPasswordForm((current) => ({ ...current, current_password: event.target.value }))} />
            </Field>
            <Field label="New Password" required>
              <input className="field-input" type="password" value={passwordForm.new_password} onChange={(event) => setPasswordForm((current) => ({ ...current, new_password: event.target.value }))} />
            </Field>
            <Field label="Confirm New Password" required>
              <input className="field-input" type="password" value={passwordForm.confirm_password} onChange={(event) => setPasswordForm((current) => ({ ...current, confirm_password: event.target.value }))} />
            </Field>
            <p className="text-xs text-slate-500">Use at least 8 characters with uppercase, lowercase, and a number.</p>
            {passwordMessage && <Message text={passwordMessage} />}
            <div className="flex justify-end">
              <button type="submit" className="btn-primary">
                <Save className="h-4 w-4" aria-hidden="true" />
                Change Password
              </button>
            </div>
          </div>
        </form>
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

function Field({ label, required, children }) {
  return (
    <label>
      <span className="field-label">{label} {required && <span className="text-red-600">*</span>}</span>
      {children}
    </label>
  );
}

function Message({ text }) {
  return (
    <div className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-medium text-blue-800">
      {text}
    </div>
  );
}
