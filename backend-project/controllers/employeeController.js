import { Employee, Department } from '../models/db.js';


export const getAll = async (req, res) => {
  try {
    const rows = await Employee.find().lean();
    const depts = await Department.find().lean();
    const deptMap = depts.reduce((acc, d) => ({ ...acc, [d.departmentCode]: d.departmentName }), {});
    
    const enriched = rows.map(emp => ({
      ...emp,
      departmentName: deptMap[emp.departmentId] || 'Unknown'
    }));
    
    res.json({ success: true, data: enriched });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// Generate the next employee number based on the highest existing one
async function generateEmployeeNumber() {
  const all = await Employee.find({}, { employeeNumber: 1 }).lean();
  let max = 0;
  for (const emp of all) {
    const match = emp.employeeNumber?.match(/^EMP-(\d+)$/);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > max) max = n;
    }
  }
  const next = max + 1;
  return `EMP-${String(next).padStart(3, '0')}`;
}

export const getNextNumber = async (req, res) => {
  try {
    const employeeNumber = await generateEmployeeNumber();
    res.json({ success: true, employeeNumber });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const create = async (req, res) => {
  try {
    // Always auto-generate — ignore any employeeNumber sent from the client
    const { employeeNumber: _ignored, ...data } = req.body;
    data.employeeNumber = await generateEmployeeNumber();
    data.createdBy = req.user?.userId;
    await Employee.create(data);
    res.json({ success: true, data });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const update = async (req, res) => {
  try {
    const { id } = req.params;
    const data = {
      ...req.body,
      updatedBy: req.user?.userId,
      updatedAt: new Date()
    };
    const employee = await Employee.findOneAndUpdate(
      { employeeNumber: id },
      data,
      { new: true, runValidators: true }
    ).lean();
    if (!employee) return res.status(404).json({ error: 'Employee not found' });
    res.json({ success: true, data: employee });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const remove = async (req, res) => {
  try {
    const { id } = req.params;
    await Employee.findOneAndDelete({ employeeNumber: id });
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

