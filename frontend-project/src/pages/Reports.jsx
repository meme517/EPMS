import { useState, useEffect } from 'react';
import { salariesApi } from '../services/api/salaries';
import { motion } from 'framer-motion';
import { Download, Printer, Calendar } from 'lucide-react';

const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December'
];

// Only months up to the current month in 2026 are valid
const currentMonthIndex = new Date().getMonth(); // 0-based
const AVAILABLE_MONTHS = MONTHS.slice(0, currentMonthIndex + 1);

function exportCSV(records, month, year) {
  if (!records.length) return;
  const headers = ['Employee Number', 'First Name', 'Last Name', 'Department', 'Position', 'Gross Salary (RWF)', 'Total Deduction (RWF)', 'Net Salary (RWF)', 'Month', 'Year'];
  const rows = records.map(r => [
    r.employeeNumber,
    r.firstName,
    r.lastName,
    r.departmentName,
    r.position || '',
    r.grossSalary,
    r.totalDeduction,
    r.netSalary,
    month,
    year
  ]);
  const csv = [headers, ...rows].map(row => row.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `payroll-report-${month}-${year}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Reports() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    month: MONTHS[currentMonthIndex],
    year: '2026'
  });

  const fetchReport = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await salariesApi.getReport(filters.month, filters.year);
      const payload = res?.data?.data ?? res?.data ?? [];
      setRecords(Array.isArray(payload) ? payload : []);
    } catch (err) {
      const msg = err?.response?.data?.error || 'Failed to fetch report';
      setError(msg);
      setRecords([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [filters]);

  // Aggregates
  const totalGross = records.reduce((acc, r) => acc + (Number(r?.grossSalary) || 0), 0);
  const totalDeduction = records.reduce((acc, r) => acc + (Number(r?.totalDeduction) || 0), 0);
  const totalNet = records.reduce((acc, r) => acc + (Number(r?.netSalary) || 0), 0);

  // Department breakdown
  const deptBreakdown = records.reduce((acc, r) => {
    const key = r.departmentName || 'Unknown';
    if (!acc[key]) acc[key] = { count: 0, net: 0 };
    acc[key].count += 1;
    acc[key].net += Number(r.netSalary) || 0;
    return acc;
  }, {});

  if (loading) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900"></div>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8 max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">Audit Reports</h1>
          <p className="text-slate-500 mt-1 italic text-sm">System-generated financial disbursement statements.</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="flex items-center gap-2 bg-white px-4 py-2 border border-slate-200 rounded-lg w-full sm:w-auto">
            <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <select
              value={filters.month}
              onChange={(e) => setFilters({ ...filters, month: e.target.value })}
              className="bg-transparent text-[11px] font-bold text-slate-700 uppercase tracking-widest outline-none cursor-pointer flex-grow"
            >
              {AVAILABLE_MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
            <select
              value={filters.year}
              onChange={(e) => setFilters({ ...filters, year: e.target.value })}
              className="bg-transparent text-[11px] font-bold text-slate-700 uppercase tracking-widest outline-none cursor-pointer flex-grow"
            >
              {['2026'].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <button
            onClick={() => window.print()}
            className="p-2.5 bg-slate-900 text-white rounded-lg hover:bg-black transition-all shrink-0"
            title="Print report"
          >
            <Printer className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Error banner */}
      {error && (
        <div className="bg-red-50 border border-red-100 text-red-600 text-sm font-medium px-4 py-3 rounded-xl">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Main table */}
        <div className="lg:col-span-3 card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="table-header">Reference</th>
                  <th className="table-header">Unit</th>
                  <th className="table-header">Gross</th>
                  <th className="table-header">Deds.</th>
                  <th className="table-header text-right">Net Final</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {records.map((r) => (
                  <tr key={r.salaryId || r._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="table-cell">
                      <span className="text-sm font-bold text-slate-900 block">{r.firstName} {r.lastName}</span>
                      <span className="text-[9px] font-bold font-mono text-slate-400 uppercase tracking-widest">{r.employeeNumber}</span>
                    </td>
                    <td className="table-cell">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{r.departmentName}</span>
                    </td>
                    <td className="table-cell font-mono text-xs text-slate-600 italic">{Number(r.grossSalary).toLocaleString()}</td>
                    <td className="table-cell font-mono text-xs text-slate-400">-{Number(r.totalDeduction).toLocaleString()}</td>
                    <td className="table-cell text-right">
                      <span className="text-sm font-bold text-slate-900 tabular-nums">{Number(r.netSalary).toLocaleString()}</span>
                    </td>
                  </tr>
                ))}
                {records.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-32 text-center text-slate-300 italic text-[11px] font-bold uppercase tracking-widest">
                      No data available for selected period
                    </td>
                  </tr>
                )}
              </tbody>
              {/* Totals footer */}
              {records.length > 0 && (
                <tfoot>
                  <tr className="border-t-2 border-slate-200 bg-slate-50">
                    <td className="table-cell font-bold text-slate-900 text-xs uppercase tracking-widest" colSpan={2}>
                      Totals — {records.length} record{records.length !== 1 ? 's' : ''}
                    </td>
                    <td className="table-cell font-mono text-xs font-bold text-slate-700">{totalGross.toLocaleString()}</td>
                    <td className="table-cell font-mono text-xs font-bold text-slate-500">-{totalDeduction.toLocaleString()}</td>
                    <td className="table-cell text-right font-bold text-slate-900 tabular-nums">{totalNet.toLocaleString()}</td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Total expenditure */}
          <div className="bg-slate-900 rounded-2xl p-10 text-white">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 mb-8">Total Expenditure</h3>
            <p className="text-4xl font-bold tracking-tight tabular-nums">{totalNet.toLocaleString()}</p>
            <p className="text-[10px] font-bold text-slate-500 mt-1 uppercase tracking-widest">RWF</p>
            <div className="mt-4 pt-4 border-t border-white/5 space-y-2">
              <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                <span>Gross</span>
                <span className="text-slate-300">{totalGross.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                <span>Deductions</span>
                <span className="text-slate-300">-{totalDeduction.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Verification + dept breakdown */}
          <div className="card p-10">
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-10">Verification</h3>
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Records</span>
                <span className="font-bold text-slate-900">{records.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Period</span>
                <span className="text-[10px] font-bold text-slate-700 tracking-widest">{filters.month} {filters.year}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Status</span>
                <span className="text-[10px] font-bold px-2 py-0.5 border border-slate-200 text-slate-900 tracking-widest">
                  {records.length > 0 ? 'VERIFIED' : 'NO DATA'}
                </span>
              </div>

              {/* Department breakdown */}
              {Object.keys(deptBreakdown).length > 0 && (
                <div className="pt-6 mt-6 border-t border-slate-50 space-y-3">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-4">By Department</p>
                  {Object.entries(deptBreakdown).map(([dept, info]) => (
                    <div key={dept} className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider truncate max-w-[100px]" title={dept}>{dept}</span>
                      <div className="text-right">
                        <span className="text-[10px] font-bold text-slate-900 tabular-nums block">{info.net.toLocaleString()}</span>
                        <span className="text-[9px] text-slate-400">{info.count} emp.</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-10 mt-10 border-t border-slate-50 flex flex-col gap-4">
                <button
                  onClick={() => exportCSV(records, filters.month, filters.year)}
                  disabled={records.length === 0}
                  className="flex items-center justify-center gap-2 py-3 bg-white border border-slate-900 text-[10px] font-bold text-slate-900 uppercase tracking-widest rounded transition-all hover:bg-slate-900 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Download className="w-3.5 h-3.5" /> Export Data
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
