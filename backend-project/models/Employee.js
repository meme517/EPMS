import mongoose from 'mongoose';

const employeeSchema = new mongoose.Schema({
  employeeNumber: { type: String, required: true, unique: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  gender: { type: String },
  departmentId: { type: String, ref: 'Department' }, // References departmentCode
  telephone: { type: String },
  hireDate: { type: Date },
  position: { type: String },
  address: { type: String },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, {
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (doc, ret) => {
      ret.employeeId = ret._id;
      return ret;
    }
  }
});

export const Employee = mongoose.model('Employee', employeeSchema);
