import { useMemo, useState, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion'; // eslint-disable-line no-unused-vars
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { formatDistanceToNow } from 'date-fns';
import { useApplications } from '../context/ApplicationContext';
import { useDebounce } from '../hooks/useDebounce';
import { formatCurrency, exportToCSV } from '../utils/helpers';
import { cn } from '../utils/cn';
import CompanyLogo from '../components/CompanyLogo';
import { JobCardSkeleton } from '../components/Skeletons';
import {
  Search, MapPin, DollarSign, Calendar, Edit, Trash2,
  Bookmark, BookmarkCheck, FilterX, FilePlus2, Download,
  Clock, SortAsc,
} from 'lucide-react';

// ── Constants ─────────────────────────────────────────────────────────────────
const TABS     = ['All', 'Applied', 'Interviewing', 'Offer', 'Rejected'];
const SORT_OPS = [
  { value: 'newest',    label: 'Date Applied (Newest)' },
  { value: 'oldest',    label: 'Date Applied (Oldest)' },
  { value: 'salary',    label: 'Salary (Highest)'      },
  { value: 'bookmarks', label: 'Bookmarks First'        },
];

const STATUS_COLORS = {
  Offer:        'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400',
  Rejected:     'bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400',
  Interviewing: 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400',
  Applied:      'bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900/30 dark:text-purple-400',
};

// ── Helpers ───────────────────────────────────────────────────────────────────
function daysAgo(dateStr) {
  if (!dateStr) return null;
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return null;
  return formatDistanceToNow(date, { addSuffix: true });
}

function StatusBadge({ status }) {
  return (
    <span className={cn('px-3 py-1 rounded-full text-xs font-semibold border whitespace-nowrap', STATUS_COLORS[status] ?? STATUS_COLORS.Applied)}>
      {status}
    </span>
  );
}

// ── Memoized Job Card Component ──────────────────────────────────────────────
const JobCard = memo(function JobCard({ app, onToggleBookmark, onDelete }) {
  const applied = daysAgo(app.appliedDate);
  
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.16 }}
      className="glass p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:shadow-xl hover:shadow-indigo-500/10 group transition-shadow"
    >
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        {/* Logo + title */}
        <div className="flex flex-1 items-center gap-3 min-w-0">
          <CompanyLogo
            company={app.company}
            containerClassName="w-12 h-12 shrink-0"
            className="w-9 h-9"
          />
          <div className="min-w-0">
            <h3 className="font-bold text-slate-900 dark:text-white truncate leading-tight">{app.role}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 truncate">{app.company}</p>
          </div>
        </div>

        {/* Meta chips */}
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mr-auto sm:mr-0">
          {app.location && (
            <span className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-lg">
              <MapPin className="w-3 h-3" />{app.location}
            </span>
          )}
          {Number(app.salary) > 0 && (
            <span className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-lg">
              <DollarSign className="w-3 h-3" />{formatCurrency(app.salary)}
            </span>
          )}
          {applied && (
            <span className="hidden md:flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-lg" title={app.appliedDate}>
              <Clock className="w-3 h-3" />{applied}
            </span>
          )}
        </div>

        {/* Status + actions */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 border-slate-100 dark:border-slate-800 pt-3 sm:pt-0 mt-1 sm:mt-0">
          <StatusBadge status={app.status} />
          <div className="flex gap-1 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
            {/* Bookmark */}
            <button
              onClick={() => onToggleBookmark(app.id)}
              className={cn(
                'p-2 rounded-lg transition-all hover:scale-110',
                app.bookmarked
                  ? 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400'
                  : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400',
              )}
              title={app.bookmarked ? 'Remove bookmark' : 'Bookmark'}>
              {app.bookmarked
                ? <BookmarkCheck className="w-4 h-4 fill-indigo-600 dark:fill-indigo-400" />
                : <Bookmark className="w-4 h-4" />}
            </button>
            {/* Edit */}
            <Link
              to={`/applications/${app.id}`}
              className="p-2 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 text-slate-400 hover:text-blue-600 transition-all hover:scale-110"
              title="Edit">
              <Edit className="w-4 h-4" />
            </Link>
            {/* Delete */}
            <button
              onClick={() => onDelete(app.id, app.company)}
              className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-500 transition-all hover:scale-110"
              title="Delete">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Applied date on mobile */}
      {applied && (
        <p className="md:hidden text-xs text-slate-400 mt-2 flex items-center gap-1">
          <Calendar className="w-3 h-3" /> {applied}
        </p>
      )}
    </motion.div>
  );
});

// ── SELECT style shared ───────────────────────────────────────────────────────
const SELECT_CLS = 'py-2.5 px-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white text-sm transition-all';

// ── Main component ────────────────────────────────────────────────────────────
export default function Applications() {
  const { applications, deleteApplication, toggleBookmark } = useApplications();

  const [search,         setSearch]         = useState('');
  const [activeTab,      setActiveTab]      = useState('All');
  const [filterLocation, setFilterLocation] = useState('All');
  const [sortBy,         setSortBy]         = useState('newest');

  const debouncedSearch = useDebounce(search, 500);

  // ── Single memoised filter + sort block ──────────────────────────────────────
  const filteredJobs = useMemo(() => {
    if (!applications) return [];

    const term = debouncedSearch.toLowerCase().trim();

    return [...applications]
      .filter((job) => {
        // Search: matches company OR role simultaneously
        if (term) {
          const inCompany = job.company?.toLowerCase().includes(term);
          const inRole    = job.role?.toLowerCase().includes(term);
          if (!inCompany && !inRole) return false;
        }
        // Tab filter (additive with location below)
        if (activeTab !== 'All' && job.status !== activeTab) return false;
        // Location filter (additive)
        if (filterLocation === 'Remote'  && !job.location?.toLowerCase().includes('remote')) return false;
        if (filterLocation === 'On-site' &&  job.location?.toLowerCase().includes('remote')) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'bookmarks') {
          if (b.bookmarked !== a.bookmarked) return b.bookmarked ? 1 : -1;
          return new Date(b.appliedDate || 0) - new Date(a.appliedDate || 0);
        }
        if (sortBy === 'salary')   return (Number(b.salary) || 0) - (Number(a.salary) || 0);
        if (sortBy === 'oldest')   return new Date(a.appliedDate || 0) - new Date(b.appliedDate || 0);
        return new Date(b.appliedDate || 0) - new Date(a.appliedDate || 0); // newest
      });
  }, [applications, debouncedSearch, activeTab, filterLocation, sortBy]);

  const isFiltered = debouncedSearch || activeTab !== 'All' || filterLocation !== 'All' || sortBy !== 'newest';

  const clearFilters = () => {
    setSearch('');
    setActiveTab('All');
    setFilterLocation('All');
    setSortBy('newest');
  };

  const handleDelete = (id, company) => {
    if (window.confirm(`Remove the application for "${company}"? This cannot be undone.`)) {
      deleteApplication(id);
      toast.success(`Removed ${company} from your tracker.`);
    }
  };

  const handleExport = () => {
    exportToCSV(applications);
    toast.success(`Exported ${applications.length} applications to CSV! 📥`);
  };

  // ── Guard ─────────────────────────────────────────────────────────────────────
  if (!applications) {
    return (
      <div className="flex flex-col gap-4">
        {Array.from({ length: 4 }).map((_, i) => <JobCardSkeleton key={i} />)}
      </div>
    );
  }

  // ── True empty state (no apps at all) ─────────────────────────────────────────
  if (applications.length === 0) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="w-20 h-20 bg-indigo-100 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
          <FilePlus2 className="w-10 h-10 text-indigo-600 dark:text-indigo-400" />
        </div>
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">No Applications Yet</h2>
        <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-8">
          Start tracking your job search by adding your first application.
        </p>
        <Link to="/applications/new"
          className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-lg shadow-indigo-600/30 transition-all hover:scale-105">
          Add your first job →
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-6">

      {/* ── Header ────────────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Applications</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {applications.length} tracked · {filteredJobs.length} shown
            {isFiltered && <span className="ml-1 text-indigo-500">(filtered)</span>}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {/* CSV Export */}
          <button onClick={handleExport}
            className="px-4 py-2.5 bg-slate-800 dark:bg-slate-700 hover:bg-slate-700 dark:hover:bg-slate-600 text-white rounded-xl flex items-center gap-2 font-medium transition-all hover:scale-105 text-sm">
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <Link to="/applications/new"
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl flex items-center gap-2 font-medium shadow-lg shadow-indigo-600/30 transition-all hover:scale-105 text-sm">
            <FilePlus2 className="w-4 h-4" /> Add Application
          </Link>
        </div>
      </div>

      {/* ── Filter Bar ────────────────────────────────────────────────────────── */}
      <div className="glass p-4 rounded-2xl flex flex-col gap-4">

        {/* Status Tabs */}
        <div className="flex overflow-x-auto gap-2 custom-scrollbar pb-1">
          {TABS.map((tab) => {
            const count = tab === 'All'
              ? applications.length
              : applications.filter((a) => a.status === tab).length;
            return (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={cn(
                  'px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-all hover:scale-105 text-sm flex items-center gap-1.5',
                  activeTab === tab
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800/60 dark:text-slate-400 dark:hover:bg-slate-700',
                )}>
                {tab}
                <span className={cn(
                  'px-1.5 py-0.5 rounded-full text-xs font-bold',
                  activeTab === tab ? 'bg-white/25 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300',
                )}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search + Dropdowns row */}
        <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search by company or role…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-sm bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none text-slate-900 dark:text-white transition-all"
            />
          </div>

          <div className="flex gap-2 flex-wrap sm:flex-nowrap">
            {/* Location filter */}
            <select value={filterLocation} onChange={(e) => setFilterLocation(e.target.value)} className={cn(SELECT_CLS, 'flex-1 sm:w-40')}>
              <option value="All">All Locations</option>
              <option value="Remote">Remote</option>
              <option value="On-site">On-site / Hybrid</option>
            </select>

            {/* Sort */}
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className={cn(SELECT_CLS, 'flex-1 sm:w-48')}>
              {SORT_OPS.map((op) => (
                <option key={op.value} value={op.value}>{op.label}</option>
              ))}
            </select>

            {/* Clear filters — only visible when active */}
            {isFiltered && (
              <button onClick={clearFilters}
                className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-all hover:scale-105 flex items-center gap-1 text-sm whitespace-nowrap"
                title="Clear all filters">
                <FilterX className="w-4 h-4" /> Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── Job list ──────────────────────────────────────────────────────────── */}
      {filteredJobs.length > 0 ? (
        <AnimatePresence mode="popLayout">
          <div className="grid gap-3">
            {filteredJobs.map((app) => (
              <JobCard 
                key={app.id} 
                app={app} 
                onToggleBookmark={toggleBookmark} 
                onDelete={handleDelete} 
              />
            ))}
          </div>
        </AnimatePresence>
      ) : (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="glass flex flex-col items-center justify-center p-12 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center"
        >
          <SortAsc className="w-10 h-10 text-slate-400 mb-4" />
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">No matching applications</h3>
          <p className="text-slate-500 dark:text-slate-400 mb-6 max-sm">
            Try adjusting your search or filters — you have {applications.length} total application{applications.length !== 1 ? 's' : ''}.
          </p>
          <button onClick={clearFilters}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition-all hover:scale-105">
            Clear all filters
          </button>
        </motion.div>
      )}
    </motion.div>
  );
}
