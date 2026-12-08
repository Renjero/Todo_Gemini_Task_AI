import mongoose from 'mongoose';
import Task from '../models/Task.js';

const isValidId = (id) => mongoose.isValidObjectId(id);
const cleanText = (value) => typeof value === 'string' ? value.trim() : '';

export const taskToolDeclarations = [
  {
    name: 'create_task',
    description: 'Create a task. Use when the user asks to add, create, or save a task.',
    parametersJsonSchema: {
      type: 'object', properties: {
        title: { type: 'string', description: 'Short task title, 2 to 120 characters.' },
        description: { type: 'string', description: 'Optional task details.' },
        status: { type: 'string', enum: ['pending', 'in-progress', 'completed'] }
      }, required: ['title']
    }
  },
  {
    name: 'list_tasks',
    description: 'List tasks. Can optionally filter by status or search title and description.',
    parametersJsonSchema: {
      type: 'object', properties: {
        status: { type: 'string', enum: ['pending', 'in-progress', 'completed'] },
        search: { type: 'string', description: 'Text to search in title or description.' },
        limit: { type: 'integer', description: 'Maximum results, from 1 to 50.' }
      }
    }
  },
  {
    name: 'get_task',
    description: 'Get one task by its MongoDB task ID.',
    parametersJsonSchema: { type: 'object', properties: { id: { type: 'string', description: 'MongoDB task ID.' } }, required: ['id'] }
  },
  {
    name: 'update_task',
    description: 'Update an existing task by ID. Only supplied fields are changed.',
    parametersJsonSchema: {
      type: 'object', properties: {
        id: { type: 'string' }, title: { type: 'string' }, description: { type: 'string' },
        status: { type: 'string', enum: ['pending', 'in-progress', 'completed'] }
      }, required: ['id']
    }
  },
  {
    name: 'delete_task',
    description: 'Permanently delete a task by ID. Only call when the user clearly requests deletion.',
    parametersJsonSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] }
  }
];

// This allowlist is the only path from model-requested tools to database operations.
export const taskToolHandlers = {
  async create_task(args = {}) {
    const title = cleanText(args.title);
    if (title.length < 2 || title.length > 120) throw new Error('Title must be between 2 and 120 characters.');
    const description = cleanText(args.description ?? '');
    if (description.length > 1000) throw new Error('Description cannot exceed 1000 characters.');
    const status = args.status ?? 'pending';
    if (!['pending', 'in-progress', 'completed'].includes(status)) throw new Error('Invalid task status.');
    const task = await Task.create({ title, description, status });
    return { success: true, task };
  },

  async list_tasks(args = {}) {
    const filter = {};
    if (args.status) {
      if (!['pending', 'in-progress', 'completed'].includes(args.status)) throw new Error('Invalid task status.');
      filter.status = args.status;
    }
    if (args.search) {
      const search = cleanText(args.search).slice(0, 100);
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    const limit = Math.min(Math.max(Number.parseInt(args.limit, 10) || 20, 1), 50);
    const tasks = await Task.find(filter).sort({ createdAt: -1 }).limit(limit).lean();
    return { success: true, count: tasks.length, tasks };
  },

  async get_task(args = {}) {
    if (!isValidId(args.id)) throw new Error('A valid task ID is required.');
    const task = await Task.findById(args.id).lean();
    if (!task) throw new Error('Task not found.');
    return { success: true, task };
  },

  async update_task(args = {}) {
    if (!isValidId(args.id)) throw new Error('A valid task ID is required.');
    const updates = {};
    if (args.title !== undefined) {
      updates.title = cleanText(args.title);
      if (updates.title.length < 2 || updates.title.length > 120) throw new Error('Title must be between 2 and 120 characters.');
    }
    if (args.description !== undefined) {
      updates.description = cleanText(args.description);
      if (updates.description.length > 1000) throw new Error('Description cannot exceed 1000 characters.');
    }
    if (args.status !== undefined) {
      if (!['pending', 'in-progress', 'completed'].includes(args.status)) throw new Error('Invalid task status.');
      updates.status = args.status;
    }
    if (!Object.keys(updates).length) throw new Error('Provide at least one field to update.');
    const task = await Task.findByIdAndUpdate(args.id, updates, { new: true, runValidators: true });
    if (!task) throw new Error('Task not found.');
    return { success: true, task };
  },

  async delete_task(args = {}) {
    if (!isValidId(args.id)) throw new Error('A valid task ID is required.');
    const task = await Task.findByIdAndDelete(args.id);
    if (!task) throw new Error('Task not found.');
    return { success: true, message: 'Task deleted.', deletedTask: task };
  }
};

export async function executeTaskTool(name, args) {
  const handler = taskToolHandlers[name];
  if (!handler) throw new Error(`Tool not allowed: ${name}`);
  return handler(args);
}
