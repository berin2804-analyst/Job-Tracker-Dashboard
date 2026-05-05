
// ─── QUICK ADD FORM ───────────────────────────────────────────────────────────
import { useState } from 'react';
import { X, Plus, Briefcase, Clock } from 'lucide-react';

const FULL_TIME_STATUSES = ['Applied','OA','HR Screen','Technical Interview','Final Round','Offer','Rejected'];
const PART_TIME_STATUSES = ['Applied','Interview','Offer','Rejected'];

const defaultFT = {
  company_name: '', role: '', company_tier: 'Other', location_city: '', location_country: '',
  visa_required: 'No', visa_sponsorship: 'Unknown', application_date: '', status: 'Applied',
  salary_range: '', recruiter_name: '', referral: 'No', job_source: 'LinkedIn',
  job_link: '', deadline: '', tech_stack_required: '', notes: '',
};
const defaultPT = {
  company_name: '', role: '', job_type: 'Waiter', location_city: '', location_country: '',
  hourly_wage: '', shift_type: 'Flexible', application_date: '', status: 'Applied',
  walk_in: 'No', recruiter_name: '', job_source: 'LinkedIn',
  job_link: '', deadline: '', immediate_availability: 'No', notes: '',
};

function Field({ label, children, required }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">
        {label}{required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}

export default function QuickAddForm({ mode, onAdd, onClose }) {
  const [form, setForm] = useState(mode === 'fulltime' ? { ...defaultFT } : { ...defaultPT });
  const [errors, setErrors] = useState({});

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const inp = (k) => ({ value: form[k] || '', onChange: e => set(k, e.target.value), className: `glass-input w-full text-sm py-2 px-3 ${errors[k] ? 'ring-1 ring-red-400' : ''}` });
  const sel = (k, opts) => (
    <select {...inp(k)} className={`glass-input w-full text-sm py-2 px-3 ${errors[k] ? 'ring-1 ring-red-400' : ''}`}>
      {opts.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  );

  const validate = () => {
    const e = {};
    if (!form.company_name.trim()) e.company_name = true;
    if (!form.role.trim()) e.role = true;
    if (!form.application_date) e.application_date = true;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    onAdd({ ...form, application_date: form.application_date || new Date().toISOString().slice(0, 10) });
    onClose();
  };

  const statuses = mode === 'fulltime' ? FULL_TIME_STATUSES : PART_TIME_STATUSES;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <div
        className="relative glass-card !bg-white/90 dark:!bg-gray-900/90 w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl animate-slide-up"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            {mode === 'fulltime' ? <Briefcase size={16} className="text-white" /> : <Clock size={16} className="text-white" />}
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900 dark:text-white">Add Application</h2>
            <p className="text-xs text-gray-400">{mode === 'fulltime' ? 'Full-Time' : 'Part-Time'} role</p>
          </div>
          <button onClick={onClose} className="ml-auto btn-icon">
            <X size={15} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Company Name" required>
              <input {...inp('company_name')} placeholder="e.g. McKinsey" />
            </Field>
            <Field label="Role" required>
              <input {...inp('role')} placeholder="e.g. Business Analyst" />
            </Field>
            <Field label="City"><input {...inp('location_city')} placeholder="Sydney" /></Field>
            <Field label="Country"><input {...inp('location_country')} placeholder="Australia" /></Field>
            <Field label="Applied Date" required>
              <input type="date" {...inp('application_date')} />
            </Field>
            <Field label="Deadline">
              <input type="date" {...inp('deadline')} />
            </Field>
            <Field label="Status">{sel('status', statuses)}</Field>
            <Field label="Source">{sel('job_source', ['LinkedIn','Company Website','Referral','Walk-in','Seek','Other'])}</Field>

            {mode === 'fulltime' ? (<>
              <Field label="Company Tier">{sel('company_tier', ['MBB','Big4','Startup','Other'])}</Field>
              <Field label="Referral">{sel('referral', ['No','Yes'])}</Field>
              <Field label="Visa Sponsorship">{sel('visa_sponsorship', ['Unknown','Yes','No'])}</Field>
              <Field label="Salary Range"><input {...inp('salary_range')} placeholder="$80,000–$95,000" /></Field>
              <Field label="Tech Stack"><input {...inp('tech_stack_required')} placeholder="Python, SQL, Tableau" /></Field>
              <Field label="Recruiter Name"><input {...inp('recruiter_name')} placeholder="Optional" /></Field>
            </>) : (<>
              <Field label="Job Type">{sel('job_type', ['Waiter','Receptionist','Retail','Barista','Other'])}</Field>
              <Field label="Shift Type">{sel('shift_type', ['Day','Night','Weekend','Flexible'])}</Field>
              <Field label="Hourly Wage"><input {...inp('hourly_wage')} placeholder="$27" /></Field>
              <Field label="Walk-in">{sel('walk_in', ['No','Yes'])}</Field>
              <Field label="Immediate Availability">{sel('immediate_availability', ['Yes','No'])}</Field>
              <Field label="Recruiter Name"><input {...inp('recruiter_name')} placeholder="Optional" /></Field>
            </>)}
          </div>

          <Field label="Job Link">
            <input {...inp('job_link')} type="url" placeholder="https://..." />
          </Field>
          <Field label="Notes">
            <textarea
              value={form.notes || ''}
              onChange={e => set('notes', e.target.value)}
              rows={2}
              placeholder="Any additional notes..."
              className="glass-input w-full text-sm py-2 px-3 resize-none"
            />
          </Field>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors">
              Cancel
            </button>
            <button type="submit" className="flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-semibold rounded-xl hover:opacity-90 transition-opacity shadow-lg">
              <Plus size={14} /> Add Application
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
