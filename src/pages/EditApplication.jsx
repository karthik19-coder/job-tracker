import { useMemo, useEffect } from 'react';
import { motion } from 'framer-motion'; // eslint-disable-line no-unused-vars
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { ArrowLeft } from 'lucide-react';
import { useApplications } from '../context/ApplicationContext';
import ApplicationForm from '../components/ApplicationForm';

export default function EditApplication() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { applications, updateApplication } = useApplications();

  // Memoize the lookup so it doesn't re-run on every render
  const app = useMemo(
    () => (applications ?? []).find((a) => a.id === id),
    [applications, id]
  );

  // Redirect if not found
  useEffect(() => {
    // Only redirect if applications are initialized/loaded
    if (!app && applications?.length > 0) {
      toast.error('Application not found');
      navigate('/applications');
    }
  }, [app, applications, navigate]);

  if (!app) return null;

  // Normalise dates to YYYY-MM-DD for <input type="date">
  const initialData = {
    ...app,
    appliedDate: app.appliedDate
      ? app.appliedDate.split('T')[0]
      : '',
    interviewDate: app.interviewDate
      ? app.interviewDate.split('T')[0]
      : '',
  };

  const handleEdit = (data) => {
    updateApplication(id, data);
    toast.success('Application updated! ✅');
    navigate('/applications');
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto">
      <div className="mb-6 flex items-center gap-4">
        <Link to="/applications"
          className="p-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-all hover:scale-105 text-slate-500 dark:text-slate-400">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Edit Application</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Editing: <span className="font-medium text-slate-700 dark:text-slate-300">{app.role}</span> @ {app.company}
          </p>
        </div>
      </div>

      <div className="glass p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <ApplicationForm initialData={initialData} onSubmit={handleEdit} buttonText="Save Changes" />
      </div>
    </motion.div>
  );
}
