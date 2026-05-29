import mongoose from 'mongoose';

const departmentSchema = new mongoose.Schema({
  departmentCode: { type: String, required: true, unique: true },
  departmentName: { type: String, required: true },
  grossSalary: { type: Number, default: 0 },
  totalDeduction: { type: Number, default: 50000 },
  salaryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Salary' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, {
  timestamps: true
});

export const Department = mongoose.model('Department', departmentSchema);
