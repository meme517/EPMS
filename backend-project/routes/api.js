import express from 'express';
import * as authController from '../controllers/authController.js';
import * as employeeController from '../controllers/employeeController.js';
import * as departmentController from '../controllers/departmentController.js';
import * as salaryController from '../controllers/salaryController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Auth (Public)
router.post('/login', authController.login);
router.post('/logout', authController.logout);
router.post('/recover', authController.recover);
router.post('/verify-recovery-word', authController.verifyRecoveryWord);
router.post('/reset-password', authController.resetPassword);
router.get('/me', authController.me);

// Protected Routes
router.use(authMiddleware);

// Departments
router.get('/departments', departmentController.getAll);
router.post('/departments', departmentController.create);

// Employees
router.get('/employees/next-number', employeeController.getNextNumber);
router.get('/employees', employeeController.getAll);
router.post('/employees', employeeController.create);
router.put('/employees/:id', employeeController.update);
router.delete('/employees/:id', employeeController.remove);


// Salaries
router.get('/salaries', salaryController.getAll);
router.post('/salaries', salaryController.create);
router.put('/salaries/:id', salaryController.update);
router.delete('/salaries/:id', salaryController.remove);

// Reports
router.get('/reports/monthly', salaryController.getMonthlyReport);

export default router;
