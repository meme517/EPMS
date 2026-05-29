import { Salary, Employee, Department } from '../models/db.js';

export const getAll = async (req, res) => {
  try {
    const rows = await Salary.find().populate('employeeId').lean();
    const depts = await Department.find().lean();
    const deptMap = depts.reduce((acc, d) => ({ ...acc, [d.departmentCode]: d.departmentName }), {});

    const enriched = rows.map(r => ({
      ...r,
      salaryId: r._id,
      firstName: r.employeeId?.firstName || 'Unknown',
      lastName: r.employeeId?.lastName || 'Employee',
      employeeNumber: r.employeeId?.employeeNumber || 'N/A',
      departmentName: r.employeeId ? deptMap[r.employeeId.departmentId] : 'N/A'
    }));

    res.json({ success: true, data: enriched });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const create = async (req, res) => {
  const { employeeNumber, month, year = new Date().getFullYear().toString() } = req.body;
  try {
    const emp = await Employee.findOne({ employeeNumber });
    if (!emp) return res.status(404).json({ error: 'Employee not found' });

    const dept = await Department.findOne({ departmentCode: emp.departmentId });
    if (!dept) return res.status(404).json({ error: 'Department code invalid' });

    const totalDeduction = 50000;
    const netSalary = dept.grossSalary - totalDeduction;

    await Salary.create({
      employeeId: emp._id,
      grossSalary: dept.grossSalary,
      totalDeduction,
      netSalary,
      month,
      year,
      createdBy: req.user?.userId
    });

    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const update = async (req, res) => {
  const { id } = req.params;
  try {
    const salary = await Salary.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
    if (!salary) return res.status(404).json({ error: 'Salary record not found' });
    res.json({ success: true, data: salary });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const remove = async (req, res) => {
  const { id } = req.params;
  try {
    await Salary.findByIdAndDelete(id);
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const getMonthlyReport = async (req, res) => {
  const { month, year } = req.query;

  if (!month) return res.status(400).json({ error: 'Month is required' });

  // Block future months in the current year
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const now = new Date();
  const reqMonthIndex = MONTHS.indexOf(month);
  const reqYear = Number(year);

  if (reqMonthIndex !== -1 && Number.isFinite(reqYear)) {
    if (reqYear === now.getFullYear() && reqMonthIndex > now.getMonth()) {
      return res.status(400).json({ error: 'Reports cannot be requested for future months.' });
    }
  }

  try {
    const filter = { month };
    if (year) filter.year = String(year);

    const rows = await Salary.find(filter).populate('employeeId').lean();
    const depts = await Department.find().lean();
    const deptMap = depts.reduce((acc, d) => ({ ...acc, [d.departmentCode]: d.departmentName }), {});

    const enriched = rows.map(r => {
      const gross = Number(r.grossSalary) || 0;
      const totalDeduction = Number(r.totalDeduction) || 0;
      const net = Number(r.netSalary) || 0;
      return {
        ...r,
        salaryId: r._id,
        grossSalary: gross,
        totalDeduction,
        netSalary: net,
        firstName: r.employeeId?.firstName || 'N/A',
        lastName: r.employeeId?.lastName || 'N/A',
        employeeNumber: r.employeeId?.employeeNumber || 'N/A',
        position: r.employeeId?.position || 'N/A',
        departmentName: r.employeeId ? deptMap[r.employeeId.departmentId] : 'N/A'
      };
    });

    res.json({ success: true, data: enriched });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
