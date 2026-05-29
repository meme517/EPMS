import React, { useState, useEffect } from 'react';
import { departmentsApi } from '../services/api/departments';
import { motion, AnimatePresence } from 'framer-motion';
import { Building2, Plus, X } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function Departments() {
  const [departments, setDepartments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    departmentCode: '',
    departmentName: '',
    grossSalary: 0,
    totalDeduction: 50000,
    salaryId: 0
  });

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      const res = await departmentsApi.getAll();
      setDepartments(Array.isArray(res?.data?.data) ? res.data.data : Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      toast.error('Failed to load departments');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await departmentsApi.create(formData);
      toast.success('Department created successfully!');
      setShowModal(false);
      fetchDepartments();
      setFormData({ departmentCode: '', departmentName: '', grossSalary: 0, salaryId: 0 });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to add department');
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 max-w-7xl mx-auto px-3 sm:px-4 py-6 sm:py-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">Organization Units</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 italic">Structural configuration and fiscal baselines.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="btn-primary flex items-center justify-center gap-2 w-full sm:w-auto px-6 sm:px-8"
        >
          <Plus className="w-4 h-4" /> Create Unit
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
{(departments || []).map((dept) => (
          <motion.div 
            key={dept.departmentCode}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="card group hover:border-slate-900 transition-all duration-300 flex flex-col p-4 sm:p-6 md:p-8"
          >
            <div className="flex-grow">
              <div className="flex justify-between items-start mb-4 sm:mb-6">
                <span className="text-[10px] font-bold text-slate-400 border border-slate-200 px-2 py-0.5 rounded uppercase tracking-widest font-mono">
                  {dept.departmentCode}
                </span>
                <Building2 className="w-4 h-4 text-slate-300 transition-colors" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight leading-tight mb-8 sm:mb-12">
                {dept.departmentName}
              </h3>
              
              <div className="space-y-3 sm:space-y-4 border-t border-slate-50 pt-6 sm:pt-8">
                <div className="flex justify-between items-center text-[10px] sm:text-[11px] font-bold">
                  <span className="text-slate-400 uppercase tracking-[0.1em]">Gross Salary</span>
                  <span className="text-slate-900 tabular-nums text-xs sm:text-sm">{dept.grossSalary?.toLocaleString()} RWF</span>
                </div>
                <div className="flex justify-between items-center text-[10px] sm:text-[11px] font-bold">
                  <span className="text-slate-400 uppercase tracking-[0.1em]">Total Deduction</span>
                  <span className="text-slate-900 tabular-nums text-xs sm:text-sm">-{dept.totalDeduction?.toLocaleString()} RWF</span>
                </div>
              </div>
            </div>

            <div className="mt-6 sm:mt-8 px-0 py-3 sm:py-4 bg-slate-900 -mx-4 sm:-mx-6 md:-mx-8 px-4 sm:px-6 md:px-8 border-t border-slate-900 flex justify-between items-baseline">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Net Salary</span>
              <span className="text-sm sm:text-base font-bold text-white tabular-nums">{(dept.grossSalary - (dept.totalDeduction || 50000))?.toLocaleString()} RWF</span>
            </div>
          </motion.div>
        ))}

      </div>

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
              className="absolute inset-0 bg-black/20" 
            />
            <motion.div 
              initial={{ scale: 0.98, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.98, opacity: 0 }}
              className="bg-white rounded-xl sm:rounded-2xl border border-slate-200 outline-none w-full max-w-md overflow-hidden relative z-10 max-h-[95vh] flex flex-col"
            >
              <div className="px-4 sm:px-6 md:px-8 py-4 sm:py-6 border-b border-slate-100 flex justify-between items-center bg-white flex-shrink-0">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 uppercase tracking-widest">Unit Config</h2>
                <button onClick={() => setShowModal(false)} className="p-2 text-slate-400 hover:text-slate-900 transition-all rounded-lg hover:bg-slate-100">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-4 sm:p-6 md:p-8 space-y-6 sm:space-y-8 overflow-y-auto">
                <div className="grid grid-cols-1 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Department Code</label>
                    <input 
                      required
                      placeholder="e.g. IT"
                      value={formData.departmentCode}
                      onChange={(e) => setFormData({...formData, departmentCode: e.target.value})}
                      className="w-full border-b border-slate-200 py-2 text-sm outline-none focus:border-slate-900 uppercase font-mono transition-all" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Department Name</label>
                    <input 
                      required
                      placeholder="e.g. Technology"
                      value={formData.departmentName}
                      onChange={(e) => setFormData({...formData, departmentName: e.target.value})}
                      className="w-full border-b border-slate-200 py-2 text-sm outline-none focus:border-slate-900 transition-all" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Gross Base Salary</label>
                    <input 
                      required
                      type="number"
                      value={formData.grossSalary}
                      onChange={(e) => setFormData({...formData, grossSalary: parseInt(e.target.value)})}
                      className="w-full border-b border-slate-200 py-2 text-sm outline-none focus:border-slate-900 transition-all tabular-nums" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Deduction</label>
                    <input 
                      type="number"
                      value={formData.totalDeduction}
                      onChange={(e) => setFormData({...formData, totalDeduction: parseInt(e.target.value)})}
                      className="w-full border-b border-slate-200 py-2 text-sm outline-none focus:border-slate-900 transition-all tabular-nums" 
                    />
                  </div>
                </div>
                <div className="mt-6 sm:mt-8 flex flex-col-reverse sm:flex-row justify-end gap-3 sm:gap-4">

                   <button type="button" onClick={() => setShowModal(false)} className="px-4 sm:px-6 py-2.5 sm:py-3 text-xs sm:text-sm font-bold text-slate-400 hover:text-slate-900 uppercase tracking-widest hover:bg-slate-50 rounded-lg transition-all">Cancel</button>
                   <button type="submit" className="btn-primary px-4 sm:px-8">Complete Setup</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
