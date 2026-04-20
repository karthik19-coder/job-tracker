import { useMemo, memo } from 'react';
import { motion } from 'framer-motion'; // eslint-disable-line no-unused-vars
import { Link } from 'react-router-dom';
import { FilePlus2 } from 'lucide-react';
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';
import { useApplications } from '../context/ApplicationContext';

const COLORS = ['#6366f1', '#818cf8', '#a5b4fc', '#4f46e5', '#3730a3', '#64748b', '#94a3b8'];
const TIP    = { borderRadius: '12px', backgroundColor: '#1e293b', border: 'none', color: '#fff' };

// ── Memoised chart sub-components ────────────────────────────────────────────
const StatusBarChart = memo(function StatusBarChart({ data }) {
  return (
    <div className="min-h-[300px]">
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} margin={{ top: 20, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} dy={10} />
          <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
          <Tooltip cursor={{ fill: '#475569', opacity: 0.1 }} contentStyle={TIP} />
          <Bar dataKey="count" name="Applications" fill="#6366f1" radius={[6, 6, 0, 0]} maxBarSize={60} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
});

const PlatformPieChart = memo(function PlatformPieChart({ data }) {
  return (
    <div className="min-h-[300px]">
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={data}
            cx="50%" cy="50%"
            innerRadius={70} outerRadius={100}
            paddingAngle={5} dataKey="value"
            label={({ name, percent }) => percent > 0.05 ? `${name} ${(percent * 100).toFixed(0)}%` : ''}
          >
            {data.map((_, i) => (
              <Cell key={`cell-${i}`} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip contentStyle={TIP} />
          <Legend verticalAlign="bottom" height={36} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
});

// ── Main ──────────────────────────────────────────────────────────────────────
export default function Analytics() {
  const { applications } = useApplications();

  // Stable reference
  const apps = useMemo(
    () => (Array.isArray(applications) ? applications : []),
    [applications],
  );

  // All transformations in one memo
  const { barData, pieData } = useMemo(() => {
    const statusMap   = {};
    const platformMap = {};

    for (const app of apps) {
      statusMap[app.status]           = (statusMap[app.status] || 0) + 1;
      const p = app.platform || 'Unknown';
      platformMap[p]                  = (platformMap[p] || 0) + 1;
    }

    return {
      barData: Object.entries(statusMap).map(([name, count]) => ({ name, count })),
      pieData: Object.entries(platformMap).map(([name, value]) => ({ name, value })),
    };
  }, [apps]);

  if (apps.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[55vh] text-center">
        <div className="w-20 h-20 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mb-6">
          <FilePlus2 className="w-10 h-10 text-indigo-500" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">No Analytics Data Yet</h2>
        <p className="text-slate-500 dark:text-slate-400 max-w-sm mb-8">
          Add some job applications to start seeing charts and trends.
        </p>
        <Link to="/applications/new"
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition-all hover:scale-105">
          Add First Application
        </Link>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Analytics</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Visualize your job search metrics and trends.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6 text-center">Applications by Status</h2>
          <StatusBarChart data={barData} />
        </div>

        <div className="glass p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6 text-center">Platform Distribution</h2>
          <PlatformPieChart data={pieData} />
        </div>
      </div>
    </motion.div>
  );
}
