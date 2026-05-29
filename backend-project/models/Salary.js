import mongoose from 'mongoose';

const salarySchema = new mongoose.Schema({
  employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  grossSalary: { type: Number, required: true },
  totalDeduction: { type: Number, default: 0 },
  netSalary: { type: Number, required: true },
  month: { type: String, required: true },
  year: { type: String, default: () => new Date().getFullYear().toString() },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, {
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (_doc, ret) => {
      ret.salaryId = ret._id;
      return ret;
    }
  }
});

export const Salary = mongoose.model('Salary', salarySchema);
