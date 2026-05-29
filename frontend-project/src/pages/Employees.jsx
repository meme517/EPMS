import React, { useState, useEffect } from 'react';
import { employeesApi } from '../services/api/employees';
import { departmentsApi } from '../services/api/departments';
import { motion, AnimatePresence } from 'framer-motion';
import { UserPlus, Search, Edit2, Trash2, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { cn } from '../lib/utils';

export default function Employees() {
  const TODAY = new Date().toISOString().split('T')[0];

  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingEmployeeId, setEditingEmployeeId] = useState(null);
  const [nextEmpNumber, setNextEmpNumber] = useState('Auto');
  const [formData, setFormData] = useState({
    employeeNumber: '',
    firstName: '',
    lastName: '',
    position: '',
    address: '',
    telephone: '',
    gender: 'Male',
    hireDate: TODAY,
    departmentId: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [empRes, deptRes] = await Promise.all([
        employeesApi.getAll(),
        departmentsApi.getAll()
      ]);
      setEmployees(Array.isArray(empRes?.data?.data) ? empRes.data.data : Array.isArray(empRes?.data) ? empRes.data : []);
      const depts = Array.isArray(deptRes?.data?.data) ? deptRes.data.data : Array.isArray(deptRes?.data) ? deptRes.data : [];
      setDepartments(depts);
      if (depts.length > 0) {
        setFormData(prev => ({ ...prev, departmentId: depts[0].departmentCode }));
      }
    } catch (err) {
      toast.error('Failed to load personnel data');
    }
  };

  const handleEdit = (emp) => {
    setEditingEmployeeId(emp.employeeNumber);
    setFormData({
      employeeNumber: emp.employeeNumber || '',
      firstName: emp.firstName || '',
      lastName: emp.lastName || '',
      position: emp.position || '',
      address: emp.address || '',
      telephone: emp.telephone || '',
      gender: emp.gender || 'Male',
      hireDate: emp.hireDate ? new Date(emp.hireDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      departmentId: emp.departmentId || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (employeeNumber) => {
    if (confirm('Are you sure you want to delete this employee record? This action cannot be undone.')) {
      try {
        await employeesApi.delete(employeeNumber);
        toast.success('Employee record deleted');
        fetchData();
      } catch (err) {
        toast.error('Failed to delete employee');
      }
    }
  };

  const resetForm = () => {
    setEditingEmployeeId(null);
    setFormData({
      employeeNumber: '',
      firstName: '',
      lastName: '',
      position: '',
      address: '',
      telephone: '',
      gender: 'Male',
      hireDate: TODAY,
      departmentId: departments[0]?.departmentCode || ''
    });
    setShowModal(false);
  };

  // Only allow letters, spaces, hyphens and apostrophes in name fields
  const handleNameInput = (e, field) => {
    const value = e.target.value.replace(/[^a-zA-ZÀ-ÿ\s'\-]/g, '');
    setFormData({ ...formData, [field]: value });
  };


const isValidRwandaPhone = (phone) => {
    const prefixes = ['+25078', '+25079', '+25072', '+25073'];
    const clean = phone.replace(/[^\d+]/g, '');
    return prefixes.some(p => clean.startsWith(p)) && clean.length === 13;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValidRwandaPhone(formData.telephone)) {
      toast.error('Phone must start with +25078, +25079, +25072 or +25073 followed by 7 digits (e.g. +250781234567)');
      return;
    }
    try {
      const payload = { ...formData, hireDate: editingEmployeeId ? formData.hireDate : TODAY };
      if (editingEmployeeId) {
        await employeesApi.update(editingEmployeeId, payload);
        toast.success('Personnel record updated');
      } else {
        await employeesApi.create(payload);
        toast.success('Personnel record created');
      }
      resetForm();
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Validation error');
    }
  };



  const filteredEmployees = employees?.filter(emp => {
    const searchStr = `${emp.firstName || ''} ${emp.lastName || ''} ${emp.employeeNumber || ''} ${emp.position || ''}`.toLowerCase();
    return searchStr.includes(search.toLowerCase());
  }) || [];

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 max-w-7xl mx-auto px-3 sm:px-4 py-6 sm:py-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">Personnel Directory</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 italic">Managing organizational human resources.</p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 w-full sm:w-auto">
          <div className="relative order-2 sm:order-1 flex-grow sm:flex-grow-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search directory..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 pr-4 py-2 sm:py-2.5 border border-slate-200 rounded-lg text-sm focus:border-slate-900 outline-none w-full sm:w-64 transition-all bg-white"
            />
          </div>
          <button 
            onClick={async () => {
              try {
                const res = await employeesApi.getNextNumber();
                setNextEmpNumber(res.data.employeeNumber);
              } catch {
                setNextEmpNumber('Auto');
              }
              setShowModal(true);
            }}
            className="btn-primary flex items-center justify-center gap-2 whitespace-nowrap order-1 sm:order-2"
          >
            <UserPlus className="w-4 h-4" /> Add Record
          </button>
        </div>
      </div>

      <div className="card p-0 flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr>
                <th className="table-header">Employee</th>
                <th className="table-header">Role & Unit</th>
                <th className="table-header">Joining Date</th>
                <th className="table-header">Contact info</th>
                <th className="table-header text-right">Options</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredEmployees.map((emp) => (
                <tr key={emp.employeeNumber} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="table-cell">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-slate-100 text-slate-600 rounded-lg flex items-center justify-center font-bold text-xs">
                        {emp.firstName?.[0]}{emp.lastName?.[0]}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-900 leading-tight">{emp.firstName} {emp.lastName}</span>
                        <span className="text-[10px] text-slate-400 font-mono mt-0.5 tracking-widest">{emp.employeeNumber}</span>
                      </div>
                    </div>
                  </td>
                  <td className="table-cell">
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-slate-700">{emp.position}</span>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{emp.departmentName}</span>
                    </div>
                  </td>
                  <td className="table-cell">
                    <span className="text-xs text-slate-500 font-mono">{new Date(emp.hireDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                  </td>
                  <td className="table-cell">
                    <div className="flex flex-col min-w-[150px]">
                      <span className="text-sm text-slate-600 tabular-nums">{emp.telephone}</span>
                      <span className="text-[11px] text-slate-400 truncate w-40" title={emp.address}>{emp.address}</span>
                    </div>
                  </td>
                  <td className="table-cell text-right">
                    <div className="flex justify-end gap-1">
                      <button 
                        onClick={() => handleEdit(emp)}
                        className="p-2 text-slate-400 hover:text-slate-900 rounded-lg transition-all" 
                        title="Edit record"
                      ><Edit2 className="w-4 h-4" /></button>
                      <button 
                        onClick={() => handleDelete(emp.employeeNumber)}
                        className="p-2 text-slate-400 hover:text-red-600 rounded-lg transition-all" 
                        title="Delete record"
                      ><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}

            </tbody>
          </table>
        </div>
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
              className="bg-white rounded-xl sm:rounded-2xl border border-slate-200 outline-none w-full max-w-2xl overflow-hidden relative z-10 flex flex-col max-h-[95vh]"
            >
              <div className="px-4 sm:px-6 md:px-8 py-4 sm:py-6 border-b border-slate-100 flex justify-between items-center bg-white flex-shrink-0">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight uppercase">{editingEmployeeId ? 'Edit Record' : 'New Record'}</h2>
                <button onClick={resetForm} className="p-2 text-slate-400 hover:text-slate-900 transition-all rounded-lg hover:bg-slate-100">
                  <X className="w-5 h-5" />
                </button>
              </div>


              <form onSubmit={handleSubmit} className="p-4 sm:p-6 md:p-8 overflow-y-auto">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 sm:gap-x-8 gap-y-4 sm:gap-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Employee Number</label>
                    <input
                      readOnly
                      value={editingEmployeeId ? formData.employeeNumber : nextEmpNumber}
                      className="w-full border-b border-slate-200 py-2 text-sm outline-none bg-slate-50 cursor-not-allowed transition-all font-mono text-slate-400"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">First Name</label>
                      <input 
                        required
                        placeholder="First"
                        value={formData.firstName}
                        onChange={(e) => handleNameInput(e, 'firstName')}
                        className="w-full border-b border-slate-200 py-2 text-sm outline-none focus:border-slate-900 transition-all" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Last Name</label>
                      <input 
                        required
                        placeholder="Last"
                        value={formData.lastName}
                        onChange={(e) => handleNameInput(e, 'lastName')}
                        className="w-full border-b border-slate-200 py-2 text-sm outline-none focus:border-slate-900 transition-all" 
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Official Designation</label>
                    <input 
                      required
                      placeholder="Executive Role"
                      value={formData.position}
                      onChange={(e) => setFormData({...formData, position: e.target.value})}
                      className="w-full border-b border-slate-200 py-2 text-sm outline-none focus:border-slate-900 transition-all" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Assigned Unit</label>
                    <select 
                      required
                      value={formData.departmentId}
                      onChange={(e) => setFormData({...formData, departmentId: e.target.value})}
                      className="w-full border-b border-slate-200 py-2 text-sm outline-none focus:border-slate-900 bg-white transition-all cursor-pointer"
                    >
                      {(departments || []).map(d => <option key={d.departmentCode} value={d.departmentCode}>{d.departmentName}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Gender Orientation</label>
                    <select 
                      required
                      value={formData.gender}
                      onChange={(e) => setFormData({...formData, gender: e.target.value})}
                      className="w-full border-b border-slate-200 py-2 text-sm outline-none focus:border-slate-900 bg-white transition-all cursor-pointer"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Contact Contact</label>
                    <input 
                      required
                      placeholder="+250..."
                      value={formData.telephone}
onChange={(e) => setFormData({...formData, telephone: e.target.value})}


                      className="w-full border-b border-slate-200 py-2 text-sm outline-none focus:border-slate-900 transition-all tabular-nums" 

                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Joining Date</label>
                    <input 
                      required
                      type="date"
                      value={TODAY}
                      readOnly
                      className="w-full border-b border-slate-200 py-2 text-sm outline-none bg-slate-50 cursor-not-allowed transition-all font-mono text-slate-500" 
                    />
                  </div>
                  <div className="sm:col-span-2 space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Physical Address</label>
                    <input 
                      required
                      placeholder="Full Address"
                      value={formData.address}
                      onChange={(e) => setFormData({...formData, address: e.target.value})}
                      className="w-full border-b border-slate-200 py-2 text-sm outline-none focus:border-slate-900 transition-all" 
                    />
                  </div>
                </div>
                <div className="mt-8 sm:mt-10 md:mt-12 flex flex-col-reverse sm:flex-row justify-end gap-3 sm:gap-4">
                   <button type="button" onClick={() => setShowModal(false)} className="px-4 sm:px-6 py-2.5 sm:py-3 text-xs sm:text-sm font-bold text-slate-400 hover:text-slate-900 uppercase tracking-widest hover:bg-slate-50 rounded-lg transition-all">Cancel</button>
                   <button type="submit" className="btn-primary px-4 sm:px-8">Save Record</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
