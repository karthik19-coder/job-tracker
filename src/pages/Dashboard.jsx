import { useMemo, memo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion'; // eslint-disable-line no-unused-vars
import { toast } from 'react-toastify';
import {
  Briefcase, Calendar, Trophy, XCircle, PlusCircle, ArrowRight, Download,
} from 'lucide-react';
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  AreaChart, Area,
} from 'recharts';
import CompanyLogo from '../components/CompanyLogo';
import { useApplications } from '../context/ApplicationContext';
import { cn } from '../utils/cn';

// ── Constants ─────────────────────────────────────────────────────────────────
const STATUS_COLORS = {
  Applied:      '#64748b',
  Interviewing: '#3b82f6',
  Offer:        '#10b981',
  Rejected:     '#ef4444',
};
const INDIGO      = '#6366f1';
const TIP_STYLE   = { borderRadius: '12px', backgroundColor: '#1e293b', border: 'none', color: '#fff' };
const GRID_STROKE = { strokeDasharray: '3 3', vertical: false, stroke: '#334155', opacity: 0.2 };
const AXIS_TICK   = { fill: '#64748b' };

// ── Memoised chart sub-components (prevent re-render unless data changes) ─────
const StatusPie = memo(function StatusPie({ data }) {
  return (
    <div className="min-h-[300px]">
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie data={data} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={4} dataKey="value">
            {data.map((entry, i) => <Cell key={i} fill={entry.color} />)}
          </Pie>
          <Tooltip contentStyle={TIP_STYLE} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
});

const VolumeArea = memo(function VolumeArea({ data }) {
  return (
    <div className="min-h-[300px]">
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="gradCount" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor={INDIGO} stopOpacity={0.8} />
              <stop offset="95%" stopColor={INDIGO} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid {...GRID_STROKE} />
          <XAxis dataKey="date" tick={AXIS_TICK} axisLine={false} tickLine={false} />
          <YAxis allowDecimals={false} tick={AXIS_TICK} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={TIP_STYLE} />
          <Area type="monotone" dataKey="count" name="Applications" stroke={INDIGO} fill="url(#gradCount)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
});

const SalaryBar = memo(function SalaryBar({ data }) {
  return (
    <div className="min-h-[300px]">
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} margin={{ top: 10, right: 20, left: 10, bottom: 5 }}>
          <CartesianGrid {...GRID_STROKE} />
          <XAxis dataKey="label" tick={AXIS_TICK} axisLine={false} tickLine={false} />
          <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} />
          <Tooltip cursor={{ fill: '#475569', opacity: 0.1 }} contentStyle={TIP_STYLE} />
          <Bar dataKey="salary" name="Salary" fill={INDIGO} radius={[6, 6, 0, 0]} maxBarSize={50} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
});

// ── Stat card ─────────────────────────────────────────────────────────────────
function StatCard({ title, value, icon, ring }) {
  const IconComp = icon;
  return (
    <div className={cn(
      'glass p-6 rounded-2xl flex items-center justify-between',
      'border border-slate-200 dark:border-slate-800',
      'hover:-translate-y-1 hover:shadow-xl transition-all cursor-default group',
    )}>
      <div>
        <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-1">{title}</p>
        <h3 className="text-3xl font-bold text-slate-900 dark:text-white">{value}</h3>
      </div>
      <div className={cn('w-14 h-14 rounded-full flex items-center justify-center transition-transform group-hover:scale-110', ring)}>
        <IconComp className="w-7 h-7" />
      </div>
    </div>
  );
}

// ── Empty chart placeholder ───────────────────────────────────────────────────
function NoData({ onImport, isImporting }) {
  return (
    <div className="glass p-10 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center text-center">
      <Briefcase className="w-12 h-12 text-slate-400 mb-4" />
      <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">No application data yet</h3>
      <p className="text-slate-500 dark:text-slate-400 mb-6 max-w-xs">
        Start by adding a job manually, or import some sample data from the external API to see how it works!
      </p>
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={onImport}
          disabled={isImporting}
          className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl flex items-center gap-2 font-medium transition-all hover:scale-105 disabled:opacity-50"
        >
          <Download className="w-5 h-5" />
          {isImporting ? 'Importing...' : 'Import Sample Data'}
        </button>
        <Link to="/applications/new"
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl flex items-center gap-2 font-medium shadow-lg shadow-indigo-600/30 transition-all hover:scale-105">
          <PlusCircle className="w-5 h-5" /> Add Job
        </Link>
      </div>
    </div>
  );
}

// ── Main Dashboard ────────────────────────────────────────────────────────────
export default function Dashboard() {
  const [isImporting, setIsImporting] = useState(false);
  const { applications, importSampleData } = useApplications();

  const handleImport = async () => {
    setIsImporting(true);
    const success = await importSampleData();
    setIsImporting(false);
    if (success) {
      toast.success('Successfully imported 8 sample jobs! 🏢');
    } else {
      toast.error('Failed to import data. Please try again.');
    }
  };

  // Stable reference — prevents nested useMemo deps from thrashing
  const apps = useMemo(
    () => (Array.isArray(applications) ? applications : []),
    [applications],
  );

  // All derived data in ONE memo — never recomputed unless apps changes
  const { stats, pieData, areaData, barData, recentActivity } = useMemo(() => {
    const total        = apps.length;
    const interviewing = apps.filter((a) => a.status === 'Interviewing').length;
    const offers       = apps.filter((a) => a.status === 'Offer').length;
    const rejections   = apps.filter((a) => a.status === 'Rejected').length;

    // Pie — status breakdown
    const statusMap = apps.reduce((acc, a) => {
      acc[a.status] = (acc[a.status] || 0) + 1;
      return acc;
    }, {});
    const pieDataArr = Object.entries(statusMap).map(([name, value]) => ({
      name, value, color: STATUS_COLORS[name] ?? '#94a3b8',
    }));

    // Area — volume by month
    const monthMap = apps.reduce((acc, a) => {
      if (!a.appliedDate) return acc;
      const label = new Date(a.appliedDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      acc[label] = (acc[label] || 0) + 1;
      return acc;
    }, {});
    const areaDataArr = Object.entries(monthMap)
      .sort(([a], [b]) => new Date(a) - new Date(b))
      .map(([date, count]) => ({ date, count }));

    // Bar — salary (active, top 5)
    const barDataArr = apps
      .filter((a) => Number(a.salary) > 0 && a.status !== 'Rejected')
      .map((a) => ({
        label:  `${a.company} · ${(a.role ?? '').split(' ')[0]}`,
        salary: Number(a.salary),
      }))
      .sort((a, b) => b.salary - a.salary)
      .slice(0, 5);

    // Recent — last 3 by createdAt
    const recentArr = [...apps]
      .sort((a, b) => new Date(b.createdAt ?? 0) - new Date(a.createdAt ?? 0))
      .slice(0, 3);

    return {
      stats: { total, interviewing, offers, rejections },
      pieData:        pieDataArr,
      areaData:       areaDataArr,
      barData:        barDataArr,
      recentActivity: recentArr,
    };
  }, [apps]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-8">

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white mb-1">
            Welcome Back! 👋
          </h1>
          <p className="text-slate-500 dark:text-slate-400">
            Here&#39;s a quick overview of your job search progress.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {apps.length > 0 && (
            <button
              onClick={handleImport}
              disabled={isImporting}
              className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl flex items-center gap-2 font-medium transition-all hover:scale-105 disabled:opacity-50"
            >
              <Download className="w-5 h-5" />
              {isImporting ? 'Importing...' : 'Import Sample Data'}
            </button>
          )}
          <Link to="/applications/new"
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl flex items-center gap-2 font-medium shadow-lg shadow-indigo-600/30 transition-all hover:scale-105 shrink-0">
            <PlusCircle className="w-5 h-5" /> Quick Add
          </Link>
        </div>
      </div>

      {/* ── Stat cards ─────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard title="Total Apps"   value={stats.total}       icon={Briefcase} ring="bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400" />
        <StatCard title="Interviewing" value={stats.interviewing} icon={Calendar}  ring="bg-yellow-100 text-yellow-600 dark:bg-yellow-900/40 dark:text-yellow-400" />
        <StatCard title="Offers"       value={stats.offers}       icon={Trophy}    ring="bg-green-100 text-green-600 dark:bg-green-900/40 dark:text-green-400" />
        <StatCard title="Rejections"   value={stats.rejections}   icon={XCircle}   ring="bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400" />
      </div>

      {/* ── Charts ─────────────────────────────────────────────────────────── */}
      {apps.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          <div className="glass p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Status Breakdown</h2>
            <StatusPie data={pieData} />
          </div>

          <div className="glass p-6 rounded-2xl border border-slate-200 dark:border-slate-800 lg:col-span-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Application Volume Over Time</h2>
            <VolumeArea data={areaData} />
          </div>

          {barData.length > 0 && (
            <div className="glass p-6 rounded-2xl border border-slate-200 dark:border-slate-800 lg:col-span-3">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Salary Comparison (Active Roles)</h2>
              <SalaryBar data={barData} />
            </div>
          )}
        </div>
      ) : (
        <NoData onImport={handleImport} isImporting={isImporting} />
      )}

      {/* ── Recent Activity ─────────────────────────────────────────────────── */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Recent Activity</h2>
          <Link to="/applications"
            className="text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 flex items-center gap-1 transition-all">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {recentActivity.length > 0 ? (
          <div className="glass rounded-2xl overflow-hidden divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800">
            {recentActivity.map((app) => (
              <div key={app.id}
                className="p-4 sm:p-5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                <div className="flex items-center gap-4">
                  <CompanyLogo company={app.company} containerClassName="w-11 h-11" className="w-8 h-8" />
                  <div>
                    <h4 className="font-semibold text-slate-900 dark:text-white text-sm">{app.role}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{app.company}</p>
                  </div>
                </div>
                <div className="text-right hidden sm:block">
                  <span className={cn(
                    'px-3 py-1 rounded-full text-xs font-semibold',
                    app.status === 'Offer'        ? 'bg-green-100 text-green-700'  :
                    app.status === 'Interviewing' ? 'bg-blue-100 text-blue-700'   :
                    app.status === 'Rejected'     ? 'bg-red-100 text-red-700'     :
                    'bg-slate-100 text-slate-600',
                  )}>
                    {app.status}
                  </span>
                  <p className="text-xs text-slate-400 mt-1">{app.appliedDate ?? '—'}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="glass p-8 text-center rounded-2xl border border-slate-200 dark:border-slate-800">
            <p className="text-slate-500 dark:text-slate-400 mb-4">No applications tracked yet.</p>
            <Link to="/applications/new"
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition-all hover:scale-105">
              Add First Application
            </Link>
          </div>
        )}
      </div>
    </motion.div>
  );
}
