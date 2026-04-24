import { CheckCircle2 } from 'lucide-react';

const checklist = [
  'Login as seeded admin account',
  'Open Settings and confirm Canumay West Elementary School plus the correct address and signatories',
  'Budget Setup: create or edit a budget, then confirm duplicate school year protection',
  'Budget Records: search, filter, sort, view, edit, archive, and export the list',
  'Categories: select the budget year, verify 100% allocation, and review balanced/overallocated status',
  'Worksheets: use Spread All, edit one item, save, and confirm monthly total equals annual amount',
  'Dashboard: switch school budget from the dropdown and confirm totals/chart change',
  'Reports: review validation summary, Print Summary, Export PDF, and Export Excel',
  'Profile: update profile details and change password',
  'Logout and login again with the updated account credentials'
];

export function FinalQaPage() {
  return (
    <section className="space-y-4">
      <PageHeader title="Final QA" description="Use this checklist before handing the system to school users." />
      <section className="ui-card overflow-hidden">
        <div className="ui-card-header">
          <h2 className="ui-card-title">Manual Acceptance Checklist</h2>
        </div>
        <div className="divide-y divide-slate-100">
          {checklist.map((item) => (
            <div key={item} className="flex items-center gap-3 px-4 py-3 text-sm">
              <CheckCircle2 className="h-4 w-4 text-green-700" aria-hidden="true" />
              <span>{item}</span>
            </div>
          ))}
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
