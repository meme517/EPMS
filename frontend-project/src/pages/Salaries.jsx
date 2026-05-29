import React, { useState, useEffect } from 'react';
import { salariesApi } from '../services/api/salaries';
import { employeesApi } from '../services/api/employees';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, Trash2, ReceiptRussianRuble } from 'lucide-react';
import { toast } from 'react-hot-toast';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function Salaries() {
  const [salaries, setSalaries] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    employeeNumber: '',
    month: MONTHS[new Date().getMonth()]
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [salRes, empRes] = await Promise.all([
        salariesApi.getAll(),
        employeesApi.getAll()
      ]);
      setSalaries(Array.isArray(salRes?.data?.data) ? salRes.data.data : Array.isArray(salRes?.data) ? salRes.data : []);
      const emps = Array.isArray(empRes?.data?.data) ? empRes.data.data : Array.isArray(empRes?.data) ? empRes.data : [];
      setEmployees(emps);
      if (emps.length > 0 && !formData.employeeNumber) {
        setFormData(prev => ({ ...prev, employeeNumber: emps[0].employeeNumber }));
      }
    } catch (err) {
      toast.error('Failed to load payroll data');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await salariesApi.create(formData);
      toast.success('Payroll record generated!');
      setShowModal(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to process salary');
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this payroll record?')) {
      try {
        await salariesApi.delete(id);
        toast.success('Record deleted');
        fetchData();
      } catch (err) {
        toast.error('Deletion failed');
      }
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 max-w-7xl mx-auto px-3 sm:px-4 py-6 sm:py-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">Payroll Operations</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 italic">Monthly disbursement processing and auditing.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="btn-primary flex items-center justify-center gap-2 w-full sm:w-auto px-6 sm:px-8"
        >
          <ReceiptRussianRuble className="w-4 h-4" /> Process Payroll
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
{(salaries || []).map((s) => (
          <motion.div 
            key={s.salaryId}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="card group hover:border-slate-900 transition-all duration-300 flex flex-col h-full p-4 sm:p-6 md:p-8"
          >
            <div className="flex-grow">
              <div className="flex justify-between items-start mb-6 sm:mb-8">
                <div className="px-2 py-0.5 border border-slate-200 text-slate-400 rounded text-[9px] font-bold uppercase tracking-widest font-mono">
                  {s.month}
                </div>
                <button 
                   onClick={() => handleDelete(s.salaryId)}
                  className="p-1.5 text-slate-300 hover:text-red-600 transition-all hover:bg-red-50 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="mb-6 sm:mb-8">
                <h3 className="text-lg font-bold text-slate-900 tracking-tight">{s.firstName} {s.lastName}</h3>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{s.departmentName}</span>
                  <span className="w-1 h-1 bg-slate-200 rounded-full" />
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest truncate">{s.position}</span>
                </div>
              </div>

                <div className="space-y-4 pt-8 border-t border-slate-50">
                  <div className="flex justify-between items-center text-[11px] font-bold">
                    <span className="text-slate-400 uppercase tracking-[0.1em]">Gross Amount</span>
                    <span className="text-slate-900 tabular-nums">{s.grossSalary?.toLocaleString()} RWF</span>
                  </div>
                  <div className="flex justify-between items-center text-[11px] font-bold">
                    <span className="text-slate-400 uppercase tracking-[0.1em]">Deductions</span>
                    <span className="text-slate-400 italic tabular-nums">-{s.totalDeduction?.toLocaleString()}</span>
                  </div>
                </div>
            </div>
            
            <div className="p-8 bg-slate-900 border-t border-slate-900">
              <div className="flex justify-between items-baseline">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Net Final (RWF)</span>
                <span className="text-xl font-bold text-white tabular-nums">{s.netSalary?.toLocaleString()}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

       <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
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
              className="bg-white rounded-2xl border border-slate-200 outline-none w-full max-w-md overflow-hidden relative z-10"
            >
              <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-white">
                <h2 className="text-lg font-bold text-slate-900 uppercase tracking-widest">Payroll Form</h2>
                <button onClick={() => setShowModal(false)} className="p-2 text-slate-400 hover:text-slate-900 transition-all">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-8 space-y-8">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Target Personnel</label>
                  <select 
                    required
                    value={formData.employeeNumber}
                    onChange={(e) => setFormData({...formData, employeeNumber: e.target.value})}
                    className="w-full border-b border-slate-200 py-2 text-sm outline-none focus:border-slate-900 bg-white transition-all cursor-pointer font-medium"
                  >
{(employees || []).map(e => (
                      <option key={e.employeeNumber} value={e.employeeNumber}>
                        {e.firstName} {e.lastName} ({e.employeeNumber})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-1 gap-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Month</label>
                    <select 
                      required
                      value={formData.month}
                      onChange={(e) => setFormData({...formData, month: e.target.value})}
                      className="w-full border-b border-slate-200 py-2 text-sm outline-none focus:border-slate-900 bg-white transition-all cursor-pointer font-medium"
                    >
                      {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                  </div>
                </div>
                
                <div className="mt-12 flex justify-end gap-4">
                   <button type="button" onClick={() => setShowModal(false)} className="px-6 py-2 text-sm font-bold text-slate-400 hover:text-slate-900 uppercase tracking-widest">Cancel</button>
                   <button type="submit" className="btn-primary px-8">Process Record</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
