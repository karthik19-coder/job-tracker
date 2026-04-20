import { useState, memo } from 'react';
import { getCompanyDomain } from '../utils/helpers';
import { cn } from '../utils/cn';

/**
 * Displays a company logo via Clearbit.
 * Falls back to a coloured initials circle if the domain is unusable or the
 * image fails to load. No fetch/state loop — just an <img> with onError.
 */

const PALETTE = [
  'bg-indigo-500', 'bg-blue-500', 'bg-violet-500',
  'bg-emerald-500', 'bg-amber-500', 'bg-rose-500',
];

function pickColor(name = '') {
  let n = 0;
  for (let i = 0; i < name.length; i++) n += name.charCodeAt(i);
  return PALETTE[n % PALETTE.length];
}

function Initials({ company, size }) {
  const letter = (company ?? '?')[0].toUpperCase();
  const color  = pickColor(company);
  return (
    <div className={cn('flex items-center justify-center font-bold text-white rounded-xl', color, size)}>
      {letter}
    </div>
  );
}

const CompanyLogo = memo(function CompanyLogo({ company, className = 'w-10 h-10', containerClassName = '' }) {
  const [failed, setFailed] = useState(false);

  // Only build a Clearbit URL for company names that look like real domains
  // OR plain names (we'll derive the domain). Skip if empty.
  const domain  = company ? getCompanyDomain(company) : null;
  const logoUrl = domain ? `https://logo.clearbit.com/${domain}` : null;

  const wrapCls = cn(
    'flex items-center justify-center rounded-xl overflow-hidden bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0',
    containerClassName,
  );

  return (
    <div className={wrapCls}>
      {!failed && logoUrl ? (
        <img
          src={logoUrl}
          alt={`${company} logo`}
          className={cn('object-contain', className)}
          onError={() => setFailed(true)}
        />
      ) : (
        <Initials company={company} size={className} />
      )}
    </div>
  );
});

export default CompanyLogo;
