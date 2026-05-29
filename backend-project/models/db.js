import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { User } from './User.js';
import { Employee } from './Employee.js';
import { Department } from './Department.js';
import { Salary } from './Salary.js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/EPMS';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('[EPMS] Connected to MongoDB'))
  .catch(err => console.error('[EPMS] MongoDB connection error:', err));

export { User, Employee, Department, Salary };
export default mongoose;
