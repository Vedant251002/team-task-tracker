import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { taskService } from '../services/task.service';
import { Task, TaskStatus } from '../types';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

const DashboardPage = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    todo: 0,
    inProgress: 0,
    inReview: 0,
    done: 0,
    blocked: 0,
  });

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      const response = await taskService.getTasks({ limit: 100 });
      setTasks(response.tasks);
      
      const stats = {
        total: response.total,
        todo: response.tasks.filter(t => t.status === TaskStatus.TODO).length,
        inProgress: response.tasks.filter(t => t.status === TaskStatus.IN_PROGRESS).length,
        inReview: response.tasks.filter(t => t.status === TaskStatus.IN_REVIEW).length,
        done: response.tasks.filter(t => t.status === TaskStatus.DONE).length,
        blocked: response.tasks.filter(t => t.status === TaskStatus.BLOCKED).length,
      };
      setStats(stats);
    } catch (error) {
      console.error('Failed to load tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case TaskStatus.TODO:
        return 'bg-white/[0.06] text-slate-100';
      case TaskStatus.IN_PROGRESS:
        return 'bg-blue-500/20 text-blue-300';
      case TaskStatus.IN_REVIEW:
        return 'bg-yellow-500/20 text-yellow-300';
      case TaskStatus.DONE:
        return 'bg-green-500/20 text-green-300';
      case TaskStatus.BLOCKED:
        return 'bg-red-500/20 text-red-300';
      default:
        return 'bg-white/[0.06] text-slate-100';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" text="Loading dashboard..." />
      </div>
    );
  }

  return (
    <div className="px-4 sm:px-0">
      <div className="mb-8 animate-slideDown">
        <h1 className="glow-text text-3xl font-bold">Dashboard</h1>
        <p className="mt-2 text-sm text-slate-200">
          Welcome back, {user?.name}!
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 mb-8">
        <div className="bg-white/[0.04] overflow-hidden shadow rounded-lg card-hover animate-slideUp border border-white/10 backdrop-blur-xl" style={{ animationDelay: '0.1s' }}>
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="rounded-md bg-indigo-500 p-3 transition-transform duration-200 hover:scale-110">
                  <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-slate-400 truncate">Total Tasks</dt>
                  <dd className="text-3xl font-semibold text-slate-50">{stats.total}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white/[0.04] overflow-hidden shadow rounded-lg card-hover animate-slideUp border border-white/10 backdrop-blur-xl" style={{ animationDelay: '0.2s' }}>
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="rounded-md bg-blue-500 p-3 transition-transform duration-200 hover:scale-110">
                  <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-slate-400 truncate">In Progress</dt>
                  <dd className="text-3xl font-semibold text-slate-50">{stats.inProgress}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white/[0.04] overflow-hidden shadow rounded-lg card-hover animate-slideUp border border-white/10 backdrop-blur-xl" style={{ animationDelay: '0.3s' }}>
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="rounded-md bg-green-500 p-3 transition-transform duration-200 hover:scale-110">
                  <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-slate-400 truncate">Completed</dt>
                  <dd className="text-3xl font-semibold text-slate-50">{stats.done}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white/[0.04] shadow overflow-hidden sm:rounded-md animate-slideUp border border-white/10 backdrop-blur-xl">
        <div className="px-4 py-5 sm:px-6 flex justify-between items-center">
          <h2 className="text-lg font-medium text-slate-50">Recent Tasks</h2>
          <Link
            to="/tasks"
            className="text-sm font-medium text-indigo-400 hover:text-indigo-500 transition-all duration-200 transform hover:scale-105"
          >
            View all
          </Link>
        </div>
        <ul className="divide-y divide-white/10">
          {tasks.slice(0, 5).map((task) => (
            <li key={task.id} className="transition-all duration-200 hover:bg-white/[0.03]">
              <div className="px-4 py-4 sm:px-6">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-indigo-400 truncate">
                      {task.title}
                    </p>
                    <p className="mt-1 text-sm text-slate-400 truncate">
                      {task.description || 'No description'}
                    </p>
                  </div>
                  <div className="ml-4 flex-shrink-0 flex items-center space-x-2">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(task.status)} transition-all duration-200`}>
                      {task.status.replace('_', ' ')}
                    </span>
                    <span className="text-xs text-slate-400">
                      {task.priority}
                    </span>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default DashboardPage;
