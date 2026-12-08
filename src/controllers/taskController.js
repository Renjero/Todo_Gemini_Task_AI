import Task from '../models/Task.js';
import mongoose from 'mongoose';

const validStatuses = ['pending', 'in-progress', 'completed'];

export async function createTask(req, res, next) {
  try {
    const { title, description = '', status = 'pending' } = req.body;
    if (typeof title !== 'string' || title.trim().length < 2 || title.trim().length > 120)
      return res.status(400).json({ success: false, message: 'Title must be between 2 and 120 characters.' });
    if (typeof description !== 'string' || description.length > 1000)
      return res.status(400).json({ success: false, message: 'Description must be a string up to 1000 characters.' });
    if (!validStatuses.includes(status)) return res.status(400).json({ success: false, message: 'Invalid status.' });
    const task = await Task.create({ title: title.trim(), description: description.trim(), status });
    res.status(201).json({ success: true, task });
  } catch (error) { next(error); }
}

export async function getTasks(req, res, next) {
  try {
    const { status, search } = req.query;
    if (status && !validStatuses.includes(status)) return res.status(400).json({ success: false, message: 'Invalid status.' });
    const filter = {};
    if (status) filter.status = status;
    if (search) filter.title = { $regex: String(search).slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
    const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 10, 1), 50);
    const [tasks, total] = await Promise.all([
      Task.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Task.countDocuments(filter)
    ]);
    res.json({ success: true, count: tasks.length, total, page, pages: Math.ceil(total / limit), tasks });
  } catch (error) { next(error); }
}

export async function getTask(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid task ID.' });
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });
    res.json({ success: true, task });
  } catch (error) { next(error); }
}

export async function updateTask(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid task ID.' });
    const allowed = ['title', 'description', 'status'];
    const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
    if (!Object.keys(updates).length) return res.status(400).json({ success: false, message: 'No valid fields provided.' });
    if (updates.title !== undefined && (typeof updates.title !== 'string' || updates.title.trim().length < 2 || updates.title.trim().length > 120))
      return res.status(400).json({ success: false, message: 'Invalid title.' });
    if (updates.description !== undefined && (typeof updates.description !== 'string' || updates.description.length > 1000))
      return res.status(400).json({ success: false, message: 'Invalid description.' });
    if (updates.status !== undefined && !validStatuses.includes(updates.status))
      return res.status(400).json({ success: false, message: 'Invalid status.' });
    if (updates.title) updates.title = updates.title.trim();
    if (updates.description !== undefined) updates.description = updates.description.trim();
    const task = await Task.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });
    res.json({ success: true, task });
  } catch (error) { next(error); }
}

export async function deleteTask(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid task ID.' });
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });
    res.json({ success: true, message: 'Task deleted.', task });
  } catch (error) { next(error); }
}
