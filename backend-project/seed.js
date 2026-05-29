import { User, Department, Employee, Salary } from './models/db.js';
import bcrypt from 'bcryptjs';

const SEED_YEAR = '2026';
// All months from January up to and including the current month
const ALL_MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const SEED_MONTHS = ALL_MONTHS.slice(0, new Date().getMonth() + 1);

async function seed() {
  console.log('Seeding database with MongoDB...');

  // ── Admin ──────────────────────────────────────────────────────────────────
  let admin = await User.findOne({ username: 'admin' });
  const hashedPassword = bcrypt.hashSync('admin123', 10);
  if (!admin) {
    admin = await User.create({
      username: 'admin',
      email: 'admin@epms.com',
      password: hashedPassword,
      recoveryWord: 'payroll2026'
    });
    console.log('Admin user created.');
  } else {
    admin.password = hashedPassword;
    if (!admin.recoveryWord) admin.recoveryWord = 'payroll2026';
    await admin.save();
    console.log('Admin updated.');
  }
  const adminId = admin._id;

  // ── Departments ────────────────────────────────────────────────────────────
  const departmentsData = [
    { departmentCode: 'CW',   departmentName: 'Carwash',               grossSalary: 300000, createdBy: adminId },
    { departmentCode: 'ST',   departmentName: 'Stock',                  grossSalary: 200000, createdBy: adminId },
    { departmentCode: 'MC',   departmentName: 'Mechanic',               grossSalary: 450000, createdBy: adminId },
    { departmentCode: 'ADMS', departmentName: 'Administration Staff',   grossSalary: 600000, createdBy: adminId },
  ];
  for (const d of departmentsData) {
    const exists = await Department.findOne({ departmentCode: d.departmentCode });
    if (!exists) await Department.create(d);
  }

  // ── Employees ──────────────────────────────────────────────────────────────
  const sampleEmployees = [
    {
      employeeNumber: 'EMP-001', firstName: 'Jean',  lastName: 'Butera',
      gender: 'Male',   departmentId: 'MC',   telephone: '+250788123456',
      hireDate: '2026-01-15', position: 'Senior Mechanic',    address: 'Kigali, Rwanda', createdBy: adminId
    },
    {
      employeeNumber: 'EMP-002', firstName: 'Alice', lastName: 'Uwase',
      gender: 'Female', departmentId: 'ADMS', telephone: '+250788654321',
      hireDate: '2026-01-10', position: 'HR Manager',          address: 'Kigali, Rwanda', createdBy: adminId
    },
    {
      employeeNumber: 'EMP-003', firstName: 'Eric',  lastName: 'Nkurunziza',
      gender: 'Male',   departmentId: 'CW',   telephone: '+250789111222',
      hireDate: '2026-02-01', position: 'Carwash Supervisor',  address: 'Kigali, Rwanda', createdBy: adminId
    },
    {
      employeeNumber: 'EMP-004', firstName: 'Grace', lastName: 'Mukamana',
      gender: 'Female', departmentId: 'ST',   telephone: '+250789333444',
      hireDate: '2026-03-01', position: 'Stock Controller',    address: 'Kigali, Rwanda', createdBy: adminId
    },
  ];
  for (const emp of sampleEmployees) {
    const exists = await Employee.findOne({ employeeNumber: emp.employeeNumber });
    if (!exists) await Employee.create(emp);
  }

  // Remove stale 2024 salary records
  const staleCount = await Salary.countDocuments({ year: '2024' });
  if (staleCount > 0) {
    await Salary.deleteMany({ year: '2024' });
    console.log('Removed stale 2024 salary records.');
  }

  const allEmployees = await Employee.find();
  const allDepartments = await Department.find();

  for (const emp of allEmployees) {
    const dept = allDepartments.find(d => d.departmentCode === emp.departmentId);
    if (!dept) continue;
    const totalDeduction = 50000;
    const netSalary = dept.grossSalary - totalDeduction;

    for (const month of SEED_MONTHS) {
      const exists = await Salary.findOne({ employeeId: emp._id, month, year: SEED_YEAR });
      if (!exists) {
        await Salary.create({
          employeeId: emp._id,
          grossSalary: dept.grossSalary,
          totalDeduction,
          netSalary,
          month,
          year: SEED_YEAR,
          createdBy: adminId
        });
      }
    }
  }

  console.log('Database seeded successfully.');
}

seed().catch(err => console.error('Seed error:', err));

export default seed;
