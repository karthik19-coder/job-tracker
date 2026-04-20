import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Loader2 } from 'lucide-react';
import { cn } from '../utils/cn';

// ── Validation schema ─────────────────────────────────────────────────────────
const schema = yup.object().shape({
  company:       yup.string().required('Company name is required'),
  role:          yup.string().required('Role is required'),
  location:      yup.string().default(''),
  salary:        yup.number()
    .transform((val, orig) => {
      if (typeof orig === 'string') {
        const cleaned = orig.replace(/[^0-9.]/g, '');
        return cleaned === '' ? null : Number(cleaned);
      }
      return val;
    })
    .nullable()
    .positive('Salary must be a positive number')
    .typeError('Salary must be a number'),
  platform:      yup.string().default(''),
  status:        yup.string().oneOf(['Applied', 'Interviewing', 'Offer', 'Rejected']).default('Applied'),
  appliedDate:   yup.string().required('Applied date is required'),
  interviewDate: yup.string().default(''),
  notes:         yup.string().default(''),
});

const DEFAULT_VALUES = {
  company:       '',
  role:          '',
  location:      '',
  salary:        '',
  platform:      '',
  status:        'Applied',
  appliedDate:   new Date().toISOString().split('T')[0],
  interviewDate: '',
  notes:         '',
  bookmarked:    false,
};

// ── Reusable field atoms ──────────────────────────────────────────────────────
const INPUT_CLS = cn(
  'w-full px-4 py-2.5 rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500',
  'bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700',
  'text-slate-900 dark:text-white placeholder:text-slate-400',
);

function Field({ label, required, error, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
      {error && (
        <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
          <span className="inline-block w-1 h-1 rounded-full bg-red-500 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

// ── Main form component ───────────────────────────────────────────────────────
export default function ApplicationForm({ initialData, onSubmit, buttonText = 'Save' }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: initialData ?? DEFAULT_VALUES,
  });

  // When initialData changes (e.g. navigating between edit routes), re-populate
  useEffect(() => {
    if (initialData) {
      reset(initialData);
    }
  }, [initialData, reset]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

        {/* Company */}
        <Field label="Company Name" required error={errors.company?.message}>
          <input {...register('company')} className={INPUT_CLS} placeholder="e.g. Google" />
        </Field>

        {/* Role */}
        <Field label="Job Role" required error={errors.role?.message}>
          <input {...register('role')} className={INPUT_CLS} placeholder="e.g. Senior Frontend Engineer" />
        </Field>

        {/* Location */}
        <Field label="Location">
          <input {...register('location')} className={INPUT_CLS} placeholder="e.g. Remote · San Francisco" />
        </Field>

        {/* Salary */}
        <Field label="Salary (USD / year)" error={errors.salary?.message}>
          <input type="number" min="0" {...register('salary')} className={INPUT_CLS} placeholder="e.g. 150000" />
        </Field>

        {/* Platform */}
        <Field label="Platform / Source">
          <input {...register('platform')} className={INPUT_CLS} placeholder="e.g. LinkedIn · Referral · AngelList" />
        </Field>

        {/* Status */}
        <Field label="Status">
          <select {...register('status')} className={cn(INPUT_CLS, 'cursor-pointer')}>
            <option value="Applied">Applied</option>
            <option value="Interviewing">Interviewing</option>
            <option value="Offer">Offer</option>
            <option value="Rejected">Rejected</option>
          </select>
        </Field>

        {/* Applied Date */}
        <Field label="Applied Date" required error={errors.appliedDate?.message}>
          <input type="date" {...register('appliedDate')} className={INPUT_CLS} />
        </Field>

        {/* Interview Date */}
        <Field label="Interview Date">
          <input type="date" {...register('interviewDate')} className={INPUT_CLS} />
        </Field>
      </div>

      {/* Notes */}
      <Field label="Notes">
        <textarea
          {...register('notes')}
          rows={3}
          className={cn(INPUT_CLS, 'resize-none')}
          placeholder="Interview rounds, key contacts, compensation details…"
        />
      </Field>

      {/* Footer */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
        <button
          type="submit"
          disabled={isSubmitting}
          className={cn(
            'px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-medium transition-all',
            'shadow-lg shadow-indigo-600/30 flex items-center gap-2',
            isSubmitting
              ? 'opacity-70 cursor-not-allowed'
              : 'hover:bg-indigo-700 hover:scale-105 active:scale-100',
          )}
        >
          {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
          {buttonText}
        </button>
      </div>
    </form>
  );
}
