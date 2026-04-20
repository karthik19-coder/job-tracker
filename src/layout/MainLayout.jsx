import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { LayoutDashboard, Briefcase, PlusCircle, PieChart, Menu, X, Trash2, AlertTriangle, ShoppingBag } from 'lucide-react';
import { useState, memo } from 'react';
import { AnimatePresence, motion } from 'framer-motion'; // eslint-disable-line no-unused-vars
import { toast } from 'react-toastify';
import { cn } from '../utils/cn';
import { useApplications } from '../context/ApplicationContext';

const navItems = [
  { name: 'Dashboard',    path: '/dashboard',        icon: LayoutDashboard },
  { name: 'Applications', path: '/applications',     icon: Briefcase },
  { name: 'Add New',      path: '/applications/new', icon: PlusCircle },
  { name: 'Analytics',    path: '/analytics',        icon: PieChart },
  { name: 'Marketplace',  path: '/resources',        icon: ShoppingBag },
];

// ── Memoised nav link ─────────────────────────────────────────────────────────
const SidebarItem = memo(function SidebarItem({ item, mobile = false, onClick }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.path}
      onClick={onClick}
      end={item.path === '/applications'}
      className={({ isActive }) => cn(
        'flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium text-sm',
        isActive
          ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
          : 'text-slate-400 hover:text-white hover:bg-slate-800',
        mobile && 'text-base py-4',
      )}
    >
      <Icon className="w-5 h-5 shrink-0" />
      <span>{item.name}</span>
    </NavLink>
  );
});

// ── Clear All Data modal ──────────────────────────────────────────────────────
function ClearDataModal({ onConfirm, onCancel }) {
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
      onClick={onCancel}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 12 }}
        transition={{ duration: 0.2 }}
        className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 p-6 max-w-sm w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-red-100 dark:bg-red-900/30 rounded-xl flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Clear All Data?</h2>
        </div>
        <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">
          This will permanently delete <strong className="text-slate-700 dark:text-slate-200">all your tracked applications</strong> and reset to a blank state. This action cannot be undone.
        </p>
        <div className="flex gap-3">
          <button onClick={onCancel}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium transition-all hover:scale-105 text-sm">
            Cancel
          </button>
          <button onClick={onConfirm}
            className="flex-1 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-medium transition-all hover:scale-105 flex items-center justify-center gap-2 text-sm">
            <Trash2 className="w-4 h-4" /> Yes, Clear All
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ── Page transition config ────────────────────────────────────────────────────
const PAGE_VARIANTS  = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } };
const PAGE_TRANSITION = { duration: 0.18, ease: 'easeOut' };

// ── Main layout ───────────────────────────────────────────────────────────────
export default function MainLayout() {
  const [mobileMenuOpen,  setMobileMenuOpen]  = useState(false);
  const [showClearModal,  setShowClearModal]  = useState(false);
  const location = useLocation();
  const { clearAllApplications } = useApplications();

  const handleClearAll = () => {
    clearAllApplications();
    setShowClearModal(false);
    toast.success('All data cleared. Starting fresh! 🧹');
  };

  return (
    <div className="min-h-screen bg-slate-900 flex text-slate-50 font-sans selection:bg-indigo-500/30">

      {/* ── Desktop Sidebar ───────────────────────────────────────────────────── */}
      <aside className="hidden md:flex flex-col w-64 h-screen fixed inset-y-0 left-0 bg-slate-900 border-r border-slate-800 z-50">
        {/* Logo */}
        <div className="flex items-center h-18 px-6 py-5 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/30">
              <span className="font-bold text-lg leading-none">+</span>
            </div>
            <span className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-indigo-200">
              JobTracker
            </span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-6 px-3 flex flex-col gap-1">
          {navItems.map((item) => (
            <SidebarItem key={item.path} item={item} />
          ))}
        </nav>

        {/* Sidebar Footer — Clear Data */}
        <div className="p-3 border-t border-slate-800 shrink-0">
          <button
            onClick={() => setShowClearModal(true)}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-500 hover:text-red-400 hover:bg-red-900/20 transition-all group"
          >
            <Trash2 className="w-4 h-4 shrink-0 group-hover:animate-bounce" />
            <span>Clear All Data</span>
          </button>
        </div>
      </aside>

      {/* ── Mobile Top Bar ────────────────────────────────────────────────────── */}
      <div className="md:hidden flex items-center justify-between h-16 px-4 fixed top-0 w-full bg-slate-900/90 backdrop-blur-md border-b border-slate-800 z-50">
        <span className="text-lg font-bold text-white">JobTracker</span>
        <button
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="p-2 text-slate-400 hover:text-white transition-colors rounded-lg hover:bg-slate-800"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* ── Mobile Dropdown ───────────────────────────────────────────────────── */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            key="mobile-menu"
            initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
            className="md:hidden fixed top-16 left-0 w-full bg-slate-900 border-b border-slate-800 z-40 p-4 shadow-xl"
          >
            <div className="flex flex-col gap-1">
              {navItems.map((item) => (
                <SidebarItem key={item.path} item={item} mobile onClick={() => setMobileMenuOpen(false)} />
              ))}
              <button
                onClick={() => { setMobileMenuOpen(false); setShowClearModal(true); }}
                className="flex items-center gap-3 px-4 py-4 rounded-xl text-base font-medium text-slate-500 hover:text-red-400 hover:bg-red-900/20 transition-all mt-1"
              >
                <Trash2 className="w-5 h-5" /> Clear All Data
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Main Content ──────────────────────────────────────────────────────── */}
      <main className="flex-1 md:ml-64 min-h-screen pt-16 md:pt-0">
        <div className="container mx-auto p-4 md:p-8 max-w-6xl">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={location.pathname}
              variants={PAGE_VARIANTS}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={PAGE_TRANSITION}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* ── Clear All Modal ───────────────────────────────────────────────────── */}
      <AnimatePresence>
        {showClearModal && (
          <ClearDataModal
            onConfirm={handleClearAll}
            onCancel={() => setShowClearModal(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
