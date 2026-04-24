import { Navigate, Route, Routes } from 'react-router-dom';
import { RequireAuth } from './auth/RequireAuth.jsx';
import { Shell } from './components/Shell.jsx';
import { BudgetCategories } from './features/categories/BudgetCategories.jsx';
import { Dashboard } from './features/dashboard/Dashboard.jsx';
import { LoginPage } from './features/auth/LoginPage.jsx';
import { BudgetRecordDetails } from './features/records/BudgetRecordDetails.jsx';
import { BudgetRecords } from './features/records/BudgetRecords.jsx';
import { BudgetReport } from './features/reports/BudgetReport.jsx';
import { BudgetWorkspace } from './features/budgets/BudgetWorkspace.jsx';
import { BudgetWorksheet } from './features/worksheets/BudgetWorksheet.jsx';
import { FinalQaPage } from './features/qa/FinalQaPage.jsx';
import { ProfilePage } from './features/profile/ProfilePage.jsx';
import { SettingsPage } from './features/settings/SettingsPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/*"
        element={
          <RequireAuth>
            <Shell>
              <Routes>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/budget-records" element={<BudgetRecords />} />
                <Route path="/budget-records/:id" element={<BudgetRecordDetails />} />
                <Route path="/categories" element={<BudgetCategories />} />
                <Route path="/budgets/new" element={<BudgetWorkspace />} />
                <Route path="/budgets/:id/edit" element={<BudgetWorkspace />} />
                <Route path="/worksheets" element={<BudgetWorksheet />} />
                <Route path="/reports" element={<BudgetReport />} />
                <Route path="/final-qa" element={<FinalQaPage />} />
                <Route path="/school-year" element={<Placeholder title="School Year Setup" />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/profile" element={<ProfilePage />} />
              </Routes>
            </Shell>
          </RequireAuth>
        }
      />
    </Routes>
  );
}

function Placeholder({ title }) {
  return (
    <section className="space-y-2">
      <h1 className="text-xl font-semibold text-slate-950">{title}</h1>
      <p className="text-xs text-slate-600">This module is ready for the next implementation pass.</p>
    </section>
  );
}
