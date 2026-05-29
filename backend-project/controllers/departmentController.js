import { Department } from '../models/db.js';


export const getAll = async (req, res) => {
  try {
    const rows = await Department.find();
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


export const create = async (req, res) => {
  try {
    const data = {
      ...req.body,
      createdBy: req.user?.userId
    };
    await Department.create(data);
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
