/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useContext,
  useCallback,
  useMemo,
  useState,
  useEffect,
  useRef,
} from 'react';
import { Loader2 } from 'lucide-react';
import { JobCardSkeleton } from '../components/Skeletons';

// ─── Mock data lives outside the component so it is NEVER recreated ──────────
const INITIAL_MOCK_DATA = [
  {
    id: '1',
    company: 'Google',
    role: 'Senior Frontend Engineer',
    location: 'Mountain View, CA',
    salary: 160000,
    platform: 'LinkedIn',
    status: 'Offer',
    appliedDate: '2023-09-01',
    interviewDate: '2023-10-15',
    notes: 'Great team, strong benefits.',
    bookmarked: true,
    createdAt: '2023-09-01T10:00:00Z',
  },
  {
    id: '2',
    company: 'Meta',
    role: 'UI Developer',
    location: 'Menlo Park, CA',
    salary: 155000,
    platform: 'Direct Website',
    status: 'Rejected',
    appliedDate: '2023-09-10',
    interviewDate: '2023-10-05',
    notes: 'Did not pass the system design round.',
    bookmarked: false,
    createdAt: '2023-09-10T12:00:00Z',
  },
  {
    id: '3',
    company: 'Stripe',
    role: 'Frontend Engineer',
    location: 'San Francisco, CA',
    salary: 145000,
    platform: 'AngelList',
    status: 'Interviewing',
    appliedDate: '2023-10-01',
    interviewDate: '2023-11-20',
    notes: 'Upcoming phone screen with engineering manager.',
    bookmarked: true,
    createdAt: '2023-10-01T08:00:00Z',
  },
  {
    id: '4',
    company: 'Vercel',
    role: 'Software Engineer, Frontend',
    location: 'Remote',
    salary: 140000,
    platform: 'Twitter',
    status: 'Applied',
    appliedDate: '2023-11-15',
    interviewDate: '',
    notes: 'Waiting for recruiter call.',
    bookmarked: false,
    createdAt: '2023-11-15T16:45:00Z',
  },
  {
    id: '5',
    company: 'Netflix',
    role: 'Senior UI Engineer',
    location: 'Los Gatos, CA',
    salary: 180000,
    platform: 'Referral',
    status: 'Interviewing',
    appliedDate: '2023-10-10',
    interviewDate: '2023-11-25',
    notes: 'Technical assessment completed.',
    bookmarked: true,
    createdAt: '2023-10-10T09:30:00Z',
  },
];

const LS_KEY = 'job-tracker-apps';

// ─── Read localStorage exactly once at module load time ───────────────────────
function loadInitialData() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw && raw !== 'undefined') {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // fall through to empty array
  }
  return [];
}

// ─── Context ──────────────────────────────────────────────────────────────────
const ApplicationContext = createContext(undefined);

export function ApplicationProvider({ children }) {
  // Lazy initializer — runs once, never triggers re-render loop
  const [applications, setApplications] = useState(loadInitialData);

  // localStorage is read synchronously in the lazy initialiser above,
  // so we're initialised immediately — no async effect needed.
  const isInitialized = true;

  // Use a ref to skip writing back on the very first render
  const isFirstRender = useRef(true);

  // Write to localStorage ONLY when applications changes AFTER first render
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(applications));
    } catch {
      // ignore storage errors
    }
  }, [applications]);

  // ── CRUD operations – all wrapped in useCallback with empty deps ────────────
  const addApplication = useCallback((job) => {
    setApplications((prev) => {
      const arr = Array.isArray(prev) ? prev : [];
      return [
        ...arr,
        {
          ...job,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
          bookmarked: false,
        },
      ];
    });
  }, []);

  const updateApplication = useCallback((id, updatedJob) => {
    setApplications((prev) => {
      const arr = Array.isArray(prev) ? prev : [];
      return arr.map((app) => (app.id === id ? { ...app, ...updatedJob } : app));
    });
  }, []);

  const deleteApplication = useCallback((id) => {
    setApplications((prev) => {
      const arr = Array.isArray(prev) ? prev : [];
      return arr.filter((app) => app.id !== id);
    });
  }, []);

  const toggleBookmark = useCallback((id) => {
    setApplications((prev) => {
      const arr = Array.isArray(prev) ? prev : [];
      return arr.map((app) =>
        app.id === id ? { ...app, bookmarked: !app.bookmarked } : app
      );
    });
  }, []);

  // ── Memoised context value – only recalculates when deps change ─────────────
  const clearAllApplications = useCallback(() => {
    setApplications([]);
  }, []);

  const importSampleData = useCallback(async () => {
    try {
      const res = await fetch('https://dummyjson.com/products?limit=8');
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      
      const sampleJobs = data.products.map(p => ({
        id: crypto.randomUUID(),
        company: p.brand || 'Global Tech',
        role: p.title,
        location: 'Remote',
        salary: p.price * 500, // Make it look like a salary
        platform: p.category,
        status: ['Applied', 'Interviewing', 'Offer'][Math.floor(Math.random() * 3)],
        appliedDate: new Date().toISOString().split('T')[0],
        notes: p.description,
        bookmarked: Math.random() > 0.7,
        createdAt: new Date().toISOString()
      }));

      setApplications(prev => [...prev, ...sampleJobs]);
      return true;
    } catch (err) {
      console.error('Import failed', err);
      return false;
    }
  }, []);

  const contextValue = useMemo(
    () => ({
      applications: Array.isArray(applications) ? applications : [],
      addApplication,
      updateApplication,
      deleteApplication,
      toggleBookmark,
      clearAllApplications,
      importSampleData,
    }),
    [applications, addApplication, updateApplication, deleteApplication, toggleBookmark, clearAllApplications, importSampleData]
  );

  // ── Loading guard ─────────────────────────────────────────────────────────
  if (!isInitialized) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-900 gap-6 p-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
            <span className="font-bold text-lg text-white leading-none">+</span>
          </div>
          <span className="text-xl font-bold text-white">JobTracker</span>
        </div>
        <div className="w-full max-w-xl flex flex-col gap-3">
          {Array.from({ length: 3 }).map((_, i) => <JobCardSkeleton key={i} />)}
        </div>
        <Loader2 className="w-6 h-6 animate-spin text-indigo-400 mt-2" />
      </div>
    );
  }

  return (
    <ApplicationContext.Provider value={contextValue}>
      {children}
    </ApplicationContext.Provider>
  );
}

export function useApplications() {
  const ctx = useContext(ApplicationContext);
  if (ctx === undefined) {
    throw new Error('useApplications must be used inside <ApplicationProvider>');
  }
  return ctx;
}
