import { useCallback, useEffect, useRef, useState } from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import TaskList from './components/TaskList';
import TaskModal from './components/TaskModal';
import TaskDetailModal from './components/TaskDetailModal';
import ConfirmDialog from './components/ConfirmDialog';
import ChatInterface from './components/ChatInterface';
import SettingsView from './components/SettingsView';
import Toast from './components/Toast';
import {
  createTask,
  deleteTask,
  getTaskById,
  getTasks,
  sendChatMessage,
  updateTask,
} from './services/api';
import { normalizeStatusKey } from './utils/taskHelpers';

const TASK_FILTER_VIEWS = new Set(['all', 'pending', 'in-progress', 'completed']);

export default function App() {
  const [activeView, setActiveView] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Dashboard summary state
  const [counts, setCounts] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
  });
  const [recentTasks, setRecentTasks] = useState([]);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState('');
  const [apiConnected, setApiConnected] = useState(null);

  // Task list state
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 9,
    totalPages: 1,
  });
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(() => {
    const saved = Number(localStorage.getItem('gemini_task_page_limit'));
    return [6, 9, 12, 24].includes(saved) ? saved : 9;
  });
  const [tasksLoading, setTasksLoading] = useState(false);
  const [tasksError, setTasksError] = useState('');
  const [updatingTaskId, setUpdatingTaskId] = useState(null);

  // Create / Edit modal state
  const [taskModal, setTaskModal] = useState({
    isOpen: false,
    mode: 'create',
    task: null,
  });
  const [modalSubmitting, setModalSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  // View details modal state (GET /api/tasks/:id)
  const [detailModal, setDetailModal] = useState({
    isOpen: false,
    task: null,
    isLoading: false,
    error: '',
  });

  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Gemini AI Chat state
  const [chatMessages, setChatMessages] = useState([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState('');

  // Toast notification state
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = 'success') => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 4000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Fetch dashboard counts & recent tasks
  const fetchDashboardData = useCallback(async () => {
    setDashboardLoading(true);
    setDashboardError('');
    try {
      const result = await getTasks({ page: 1, limit: 100 });
      const fetched = result.tasks;
      const total = result.pagination.total;

      if (total <= fetched.length) {
        const pending = fetched.filter(
          (t) => normalizeStatusKey(t.status) === 'pending'
        ).length;
        const inProgress = fetched.filter(
          (t) => normalizeStatusKey(t.status) === 'in-progress'
        ).length;
        const completed = fetched.filter(
          (t) => normalizeStatusKey(t.status) === 'completed'
        ).length;

        setCounts({ total, pending, inProgress, completed });
      } else {
        const [pendingRes, inProgressRes, completedRes] = await Promise.all([
          getTasks({ status: 'pending', page: 1, limit: 1 }),
          getTasks({ status: 'in-progress', page: 1, limit: 1 }),
          getTasks({ status: 'completed', page: 1, limit: 1 }),
        ]);

        setCounts({
          total,
          pending: pendingRes.pagination.total,
          inProgress: inProgressRes.pagination.total,
          completed: completedRes.pagination.total,
        });
      }

      setRecentTasks(fetched.slice(0, 6));
      setApiConnected(true);
    } catch (err) {
      setDashboardError(err.message || 'Failed to load dashboard tasks.');
      if (err.status === 0) setApiConnected(false);
    } finally {
      setDashboardLoading(false);
    }
  }, []);

  // Fetch paginated/filtered tasks for TaskList views
  const fetchFilteredTasks = useCallback(async () => {
    const statusParam = TASK_FILTER_VIEWS.has(activeView) ? activeView : 'all';
    setTasksLoading(true);
    setTasksError('');
    try {
      const result = await getTasks({
        status: statusParam === 'all' ? '' : statusParam,
        search: debouncedSearch,
        page,
        limit,
      });
      setTasks(result.tasks);
      setPagination(result.pagination);
      setApiConnected(true);
    } catch (err) {
      setTasksError(err.message || 'Failed to load tasks.');
      if (err.status === 0) setApiConnected(false);
    } finally {
      setTasksLoading(false);
    }
  }, [activeView, debouncedSearch, page, limit]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  useEffect(() => {
    if (TASK_FILTER_VIEWS.has(activeView)) {
      fetchFilteredTasks();
    }
  }, [activeView, fetchFilteredTasks]);

  const refreshActiveData = useCallback(async () => {
    const jobs = [fetchDashboardData()];
    if (TASK_FILTER_VIEWS.has(activeView)) {
      jobs.push(fetchFilteredTasks());
    }
    await Promise.all(jobs);
  }, [activeView, fetchDashboardData, fetchFilteredTasks]);

  const handleSelectView = (view) => {
    setActiveView(view);
    if (TASK_FILTER_VIEWS.has(view)) {
      setPage(1);
    }
  };

  const handleStatusDropdownChange = (nextStatus) => {
    setPage(1);
    setActiveView(nextStatus === 'all' ? 'all' : nextStatus);
  };

  const handleLimitChange = (newLimit) => {
    setLimit(newLimit);
    setPage(1);
    localStorage.setItem('gemini_task_page_limit', String(newLimit));
  };

  // Open create/edit modal
  const openCreateModal = () => {
    setModalError('');
    setTaskModal({ isOpen: true, mode: 'create', task: null });
  };

  const openEditModal = (task) => {
    setDetailModal((prev) => ({ ...prev, isOpen: false }));
    setModalError('');
    setTaskModal({ isOpen: true, mode: 'edit', task });
  };

  const closeTaskModal = () => {
    if (modalSubmitting) return;
    setTaskModal({ isOpen: false, mode: 'create', task: null });
    setModalError('');
  };

  const handleTaskFormSubmit = async (formValues) => {
    setModalSubmitting(true);
    setModalError('');
    try {
      if (taskModal.mode === 'edit' && taskModal.task?.id) {
        await updateTask(taskModal.task.id, formValues);
        showToast('Task updated successfully.');
      } else {
        await createTask(formValues);
        showToast('Task created successfully.');
      }
      setTaskModal({ isOpen: false, mode: 'create', task: null });
      await refreshActiveData();
    } catch (err) {
      setModalError(err.message || 'Failed to save task.');
    } finally {
      setModalSubmitting(false);
    }
  };

  // View single task details via GET /api/tasks/:id
  const handleViewTask = async (task) => {
    setDetailModal({
      isOpen: true,
      task,
      isLoading: true,
      error: '',
    });
    try {
      const freshTask = await getTaskById(task.id);
      setDetailModal({
        isOpen: true,
        task: freshTask || task,
        isLoading: false,
        error: '',
      });
    } catch (err) {
      setDetailModal({
        isOpen: true,
        task: null,
        isLoading: false,
        error: err.message || 'Failed to load task details.',
      });
    }
  };

  // Quick status update from TaskCard
  const handleQuickStatusChange = async (task, newStatus) => {
    setUpdatingTaskId(task.id);
    try {
      await updateTask(task.id, { status: newStatus });
      showToast(`Moved "${task.title}" to ${newStatus.replace('-', ' ')}.`);
      await refreshActiveData();
    } catch (err) {
      showToast(err.message || 'Failed to update task status.', 'error');
    } finally {
      setUpdatingTaskId(null);
    }
  };

  // Delete confirmation & execution
  const handleRequestDelete = (task) => {
    setDetailModal((prev) => ({ ...prev, isOpen: false }));
    setDeleteTarget(task);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget?.id) return;
    setDeleting(true);
    try {
      await deleteTask(deleteTarget.id);
      showToast(`Deleted "${deleteTarget.title}".`);
      setDeleteTarget(null);
      await refreshActiveData();
    } catch (err) {
      showToast(err.message || 'Failed to delete task.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  // Gemini AI Chat
  const handleSendChatMessage = async (text) => {
    const userMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };

    setChatMessages((prev) => [...prev, userMessage]);
    setChatLoading(true);
    setChatError('');

    try {
      const result = await sendChatMessage(text);
      const aiMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: result.reply,
        toolCalls: result.toolCalls,
        timestamp: new Date().toISOString(),
      };
      setChatMessages((prev) => [...prev, aiMessage]);
      setApiConnected(true);

      // Sync dashboard/task views with any changes Gemini made on the backend
      refreshActiveData();
    } catch (err) {
      const errorText =
        err.message || 'Failed to communicate with Gemini AI assistant.';
      setChatError(errorText);
      const errMessage = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: errorText,
        isError: true,
        timestamp: new Date().toISOString(),
      };
      setChatMessages((prev) => [...prev, errMessage]);
      if (err.status === 0) setApiConnected(false);
    } finally {
      setChatLoading(false);
    }
  };

  const currentStatusFilter = TASK_FILTER_VIEWS.has(activeView)
    ? activeView
    : 'all';

  return (
    <div className="flex min-h-screen bg-[#09090b] text-zinc-100">
      <Sidebar
        activeView={activeView}
        onSelectView={handleSelectView}
        counts={counts}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar
          activeView={activeView}
          onOpenSidebar={() => setSidebarOpen(true)}
          onAddTask={openCreateModal}
          onOpenAssistant={() => handleSelectView('assistant')}
          onRefresh={refreshActiveData}
          isRefreshing={dashboardLoading || tasksLoading}
          apiConnected={apiConnected}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          {activeView === 'dashboard' && (
            <Dashboard
              counts={counts}
              recentTasks={recentTasks}
              isLoading={dashboardLoading}
              error={dashboardError}
              onRetry={fetchDashboardData}
              onNavigate={handleSelectView}
              onAddTask={openCreateModal}
              onOpenAssistant={() => handleSelectView('assistant')}
              onViewTask={handleViewTask}
              onEditTask={openEditModal}
              onDeleteTask={handleRequestDelete}
              onQuickStatusChange={handleQuickStatusChange}
              updatingTaskId={updatingTaskId}
            />
          )}

          {TASK_FILTER_VIEWS.has(activeView) && (
            <TaskList
              tasks={tasks}
              pagination={pagination}
              statusFilter={currentStatusFilter}
              onStatusFilterChange={handleStatusDropdownChange}
              searchQuery={searchInput}
              onSearchChange={setSearchInput}
              onPageChange={setPage}
              onLimitChange={handleLimitChange}
              isLoading={tasksLoading}
              error={tasksError}
              onRetry={fetchFilteredTasks}
              onAddTask={openCreateModal}
              onViewTask={handleViewTask}
              onEditTask={openEditModal}
              onDeleteTask={handleRequestDelete}
              onQuickStatusChange={handleQuickStatusChange}
              updatingTaskId={updatingTaskId}
            />
          )}

          {activeView === 'assistant' && (
            <ChatInterface
              messages={chatMessages}
              onSendMessage={handleSendChatMessage}
              onClearMessages={() => {
                setChatMessages([]);
                setChatError('');
              }}
              isLoading={chatLoading}
              error={chatError}
            />
          )}

          {activeView === 'settings' && (
            <SettingsView
              defaultLimit={limit}
              onChangeDefaultLimit={handleLimitChange}
              onClearChatHistory={() => {
                setChatMessages([]);
                setChatError('');
                showToast('Chat history cleared.');
              }}
              chatMessageCount={chatMessages.length}
            />
          )}
        </main>
      </div>

      {/* Modals & Notifications */}
      <TaskModal
        isOpen={taskModal.isOpen}
        mode={taskModal.mode}
        task={taskModal.task}
        onClose={closeTaskModal}
        onSubmit={handleTaskFormSubmit}
        isSubmitting={modalSubmitting}
        apiError={modalError}
      />

      <TaskDetailModal
        isOpen={detailModal.isOpen}
        task={detailModal.task}
        isLoading={detailModal.isLoading}
        error={detailModal.error}
        onClose={() =>
          setDetailModal({ isOpen: false, task: null, isLoading: false, error: '' })
        }
        onEdit={openEditModal}
        onDelete={handleRequestDelete}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Task"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Task"
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        isLoading={deleting}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
