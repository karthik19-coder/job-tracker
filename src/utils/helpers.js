export function getCompanyDomain(company) {
  if (!company) return 'placeholder.com';
  const clean = company.toLowerCase().trim().replace(/[^a-z0-9]/g, '');
  return `${clean}.com`;
}

export function formatCurrency(amount) {
  if (!amount || isNaN(amount)) return 'N/A';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Converts an array of job objects to a CSV string and triggers a download.
 */
export function exportToCSV(applications) {
  if (!applications || applications.length === 0) return;

  const HEADERS = ['Company', 'Role', 'Location', 'Salary', 'Platform', 'Status', 'Applied Date', 'Interview Date', 'Notes', 'Bookmarked'];

  const escape = (val) => {
    const str = val == null ? '' : String(val);
    // Wrap in quotes if contains comma, quote, or newline
    return str.includes(',') || str.includes('"') || str.includes('\n')
      ? `"${str.replace(/"/g, '""')}"`
      : str;
  };

  const rows = applications.map((app) => [
    escape(app.company),
    escape(app.role),
    escape(app.location),
    escape(app.salary),
    escape(app.platform),
    escape(app.status),
    escape(app.appliedDate),
    escape(app.interviewDate),
    escape(app.notes),
    escape(app.bookmarked ? 'Yes' : 'No'),
  ].join(','));

  const csv = [HEADERS.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href     = url;
  link.download = `job-tracker-export-${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
