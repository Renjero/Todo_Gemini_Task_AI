const rawBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, status = 500, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

function normalizeTask(rawTask) {
  if (!rawTask || typeof rawTask !== 'object') return null;
  return {
    ...rawTask,
    id: rawTask.id || rawTask._id,
    title: rawTask.title || '',
    description: rawTask.description || '',
    status: rawTask.status || 'pending',
    createdAt: rawTask.createdAt || rawTask.created_at || null,
    updatedAt: rawTask.updatedAt || rawTask.updated_at || null,
  };
}

function extractTask(payload) {
  if (!payload) return null;
  if (payload.task) return normalizeTask(payload.task);
  if (payload.data && !Array.isArray(payload.data)) {
    return normalizeTask(payload.data);
  }
  if (payload._id || payload.id || payload.title) {
    return normalizeTask(payload);
  }
  return null;
}

function extractTaskList(payload, requestedPage = 1, requestedLimit = 10) {
  if (Array.isArray(payload)) {
    const tasks = payload.map(normalizeTask).filter(Boolean);
    return {
      tasks,
      pagination: {
        total: tasks.length,
        page: requestedPage,
        limit: requestedLimit,
        totalPages: Math.max(1, Math.ceil(tasks.length / requestedLimit)),
      },
    };
  }

  const rawList =
    (Array.isArray(payload?.tasks) && payload.tasks) ||
    (Array.isArray(payload?.data) && payload.data) ||
    (Array.isArray(payload?.results) && payload.results) ||
    [];

  const tasks = rawList.map(normalizeTask).filter(Boolean);

  const meta = payload?.pagination || payload || {};
  const total =
    Number(meta.total ?? meta.totalTasks ?? meta.totalCount ?? meta.count) ||
    tasks.length;
  const page = Number(meta.page ?? meta.currentPage) || requestedPage;
  const limit = Number(meta.limit ?? meta.pageSize) || requestedLimit;
  const totalPages =
    Number(meta.totalPages ?? meta.pages) ||
    Math.max(1, Math.ceil(total / limit));

  return {
    tasks,
    pagination: {
      total,
      page,
      limit,
      totalPages,
    },
  };
}

async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  let response;
  try {
    response = await fetch(url, config);
  } catch {
    throw new ApiError(
      `Unable to reach the backend server at ${API_BASE_URL}. Make sure your Express API is running.`,
      0
    );
  }

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      data = await response.json();
    } catch {
      data = null;
    }
  } else {
    const text = await response.text();
    data = text ? { message: text } : null;
  }

  if (!response.ok || data?.success === false) {
    const message =
      data?.message ||
      data?.error ||
      (Array.isArray(data?.errors) ? data.errors.join(', ') : null) ||
      `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status, data);
  }

  return data;
}

/**
 * Fetch tasks with optional filters and pagination
 * GET /api/tasks?status=&search=&page=&limit=
 */
export async function getTasks({
  status = '',
  search = '',
  page = 1,
  limit = 10,
} = {}) {
  const params = new URLSearchParams();
  if (status && status !== 'all') params.set('status', status);
  if (search && search.trim()) params.set('search', search.trim());
  if (page) params.set('page', String(page));
  if (limit) params.set('limit', String(limit));

  const queryString = params.toString();
  const endpoint = queryString ? `/api/tasks?${queryString}` : '/api/tasks';
  const payload = await request(endpoint, { method: 'GET' });
  return extractTaskList(payload, page, limit);
}

/**
 * Fetch a single task by ID
 * GET /api/tasks/:id
 */
export async function getTaskById(id) {
  const payload = await request(`/api/tasks/${encodeURIComponent(id)}`, {
    method: 'GET',
  });
  return extractTask(payload);
}

/**
 * Create a new task
 * POST /api/tasks
 */
export async function createTask({ title, description, status = 'pending' }) {
  const payload = await request('/api/tasks', {
    method: 'POST',
    body: JSON.stringify({ title, description, status }),
  });
  return extractTask(payload);
}

/**
 * Update an existing task
 * PATCH /api/tasks/:id
 */
export async function updateTask(id, updates) {
  const payload = await request(`/api/tasks/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
  return extractTask(payload);
}

/**
 * Delete a task by ID
 * DELETE /api/tasks/:id
 */
export async function deleteTask(id) {
  return request(`/api/tasks/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

/**
 * Send a natural-language prompt to the Gemini CRUD Agent
 * POST /api/agent/chat
 */
export async function sendChatMessage(message) {
  const payload = await request('/api/agent/chat', {
    method: 'POST',
    body: JSON.stringify({ message }),
  });

  return {
    success: payload?.success ?? true,
    reply: payload?.reply || payload?.message || 'Done.',
    toolCalls: Array.isArray(payload?.toolCalls) ? payload.toolCalls : [],
  };
}

/**
 * Test connectivity to the configured backend API
 */
export async function checkApiConnection() {
  const start = performance.now();
  await getTasks({ page: 1, limit: 1 });
  const latencyMs = Math.round(performance.now() - start);
  return { connected: true, latencyMs, baseUrl: API_BASE_URL };
}
