import { useState, useEffect } from 'react';
import { employeesApi } from '../services/api/employees.js';
import { departmentsApi } from '../services/api/departments.js';
import { salariesApi } from '../services/api/salaries.js';

import { motion } from 'framer-motion';
import { Users, Building2, ReceiptRussianRuble, TrendingUp, UserPlus, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';

export default function Dashboard() {
  const [stats, setStats] = useState({
    employees: 0,
    departments: 0,
    totalPayroll: 0,
    month: new Date().toLocaleString('default', { month: 'long' }),
    year: new Date().getFullYear()
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [empRes, deptRes, salRes] = await Promise.all([
        employeesApi.getAll(),
        departmentsApi.getAll(),
        salariesApi.getAll()
      ]);

      const currentMonth = new Date().toLocaleString('default', { month: 'long' });
      const currentYear = new Date().getFullYear();
      
      const employees = empRes.data || [];
      const departments = deptRes.data || [];
      const allSalaries = (salRes.data?.data || salRes.data || []);

      const monthlySalaries = (allSalaries || []).filter((s) => s.month === currentMonth);
      const totalPayroll = monthlySalaries.reduce((acc, s) => acc + s.netSalary, 0, 0);

      setStats({
        employees: employees.length,
        departments: departments.length,
        totalPayroll,
        month: currentMonth,
        year: currentYear
      });
    } catch (err) {
      console.error(err);
    }
  };


  const cards = [
    { name: 'Total Employees', value: stats.employees, icon: Users, link: '/employees' },
    { name: 'Active Departments', value: stats.departments, icon: Building2, link: '/departments' },
    { name: 'Monthly Payroll', value: `${stats.totalPayroll.toLocaleString()} RWF`, icon: ReceiptRussianRuble, link: '/salaries' },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 max-w-7xl mx-auto px-4 py-8"
    >
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div className="w-full sm:w-auto">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">Management Dashboard</h1>
          <p className="text-slate-500 mt-1 font-medium text-sm sm:text-base">System audit for <span className="text-slate-900 font-bold">{stats.month} {stats.year}</span>.</p>
        </div>
        <div className="flex gap-3 w-full sm:w-auto">
          <Link to="/employees" className="btn-primary flex items-center justify-center gap-2 w-full sm:w-auto px-6">
            <UserPlus className="w-4 h-4" /> Register Personnel
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.name}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="card p-4 sm:p-6 md:p-8 flex flex-col justify-between hover:border-slate-900 transition-all duration-300 group"
            >
              <div>
                <div className="p-2 border border-slate-100 rounded-lg w-fit mb-4 group-hover:bg-slate-900 group-hover:text-white transition-colors">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">{card.name}</h3>
                <p className="text-3xl font-bold text-slate-900 mt-1">{card.value}</p>
              </div>
              <Link to={card.link} className="mt-8 text-xs font-bold text-slate-900 flex items-center gap-1 transition-all group-hover:translate-x-1">
                View Details →
              </Link>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="card">
          <div className="px-4 sm:px-6 md:px-8 py-4 sm:py-5 border-b border-slate-100 flex justify-between items-center bg-white">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-widest">
              Recent Activity
            </h2>
            <button className="text-[11px] font-bold text-slate-400 hover:text-slate-900 uppercase tracking-widest transition-colors">Audit Log</button>
          </div>
          <div className="px-4 sm:px-6 md:px-8 py-4 sm:py-6">
            <div className="space-y-6">
              {[
                { title: 'New payroll generated for Administration Staff', time: '10 mins ago' },
                { title: 'Employee EMP-004 profile updated', time: '2 hours ago' },
                { title: 'System backup completed successfully', time: '5 hours ago' }
              ].map((activity, i) => (
                <div key={i} className="flex items-start gap-4 border-l-2 border-slate-100 pl-4 py-1">
                  <div>
                    <p className="text-sm font-medium text-slate-800 leading-snug">{activity.title}</p>
                    <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-wider">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card bg-slate-900 text-white overflow-hidden p-4 sm:p-6 md:p-8">
          <h2 className="text-sm font-bold uppercase tracking-[0.2em] mb-8 sm:mb-12 text-slate-400">Resource Utilization</h2>
          <div className="space-y-8 sm:space-y-12">
            <div>
              <div className="flex justify-between text-[11px] font-bold uppercase tracking-wider mb-4">
                <span className="text-slate-400">Budget Consumed</span>
                <span className="text-white">72%</span>
              </div>
              <div className="h-1 bg-white/10 rounded-full">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: '72%' }}
                  transition={{ duration: 1, ease: 'circOut' }}
                  className="h-full bg-white" 
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-[11px] font-bold uppercase tracking-wider mb-4">
                <span className="text-slate-400">Retention Reliability</span>
                <span className="text-white">94%</span>
              </div>
              <div className="h-1 bg-white/10 rounded-full">
                 <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: '94%' }}
                  transition={{ duration: 1, delay: 0.2, ease: 'circOut' }}
                  className="h-full bg-white" 
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

