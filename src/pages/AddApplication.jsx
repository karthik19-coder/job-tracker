import { motion } from 'framer-motion'; // eslint-disable-line no-unused-vars
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { ArrowLeft } from 'lucide-react';
import { useApplications } from '../context/ApplicationContext';
import ApplicationForm from '../components/ApplicationForm';

export default function AddApplication() {
  const { addApplication } = useApplications();
  const navigate = useNavigate();

  const handleAdd = (data) => {
    addApplication(data);
    toast.success('Application saved! 🚀');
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
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Add Application</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Track a new job opportunity.</p>
        </div>
      </div>

      <div className="glass p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <ApplicationForm onSubmit={handleAdd} buttonText="Save Application" />
      </div>
    </motion.div>
  );
}
