import type { MaintenanceTask, TaskStatus, Priority } from '../types';
import { storage, generateId } from './storage';

const TASK_KEY = 'maintenanceTasks';

const PRIORITY_ORDER: Record<Priority, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3
};

export const maintenanceTaskService = {
  getAll(): MaintenanceTask[] {
    return storage.get<MaintenanceTask[]>(TASK_KEY) || [];
  },

  getById(id: string): MaintenanceTask | undefined {
    return this.getAll().find(t => t.id === id);
  },

  getByCode(code: string): MaintenanceTask | undefined {
    return this.getAll().find(t => t.taskCode === code);
  },

  getByArrayId(arrayId: string): MaintenanceTask[] {
    return this.getAll().filter(t => t.arrayId === arrayId);
  },

  getByInverterId(inverterId: string): MaintenanceTask[] {
    return this.getAll().filter(t => t.inverterId === inverterId);
  },

  getByStatus(status: TaskStatus): MaintenanceTask[] {
    return this.getAll().filter(t => t.status === status);
  },

  getByPriority(priority: Priority): MaintenanceTask[] {
    return this.getAll().filter(t => t.priority === priority);
  },

  getSortedByPriority(): MaintenanceTask[] {
    return [...this.getAll()].sort((a, b) => {
      if (PRIORITY_ORDER[a.priority] !== PRIORITY_ORDER[b.priority]) {
        return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
      }
      return new Date(a.createTime).getTime() - new Date(b.createTime).getTime();
    });
  },

  create(data: Omit<MaintenanceTask, 'id' | 'taskCode' | 'createTime' | 'lastUpdateTime'>): MaintenanceTask {
    const now = new Date().toISOString();
    const date = now.split('T')[0].replace(/-/g, '');
    const seq = this.getAll().filter(t => t.taskCode.includes(date)).length + 1;
    const task: MaintenanceTask = {
      ...data,
      id: generateId('MT'),
      taskCode: `MT-${date}-${seq.toString().padStart(3, '0')}`,
      createTime: now,
      lastUpdateTime: now
    };
    const tasks = this.getAll();
    tasks.push(task);
    storage.set(TASK_KEY, tasks);
    return task;
  },

  update(id: string, data: Partial<Omit<MaintenanceTask, 'id' | 'taskCode' | 'createTime'>>): MaintenanceTask | undefined {
    const tasks = this.getAll();
    const index = tasks.findIndex(t => t.id === id);
    if (index === -1) return undefined;
    tasks[index] = {
      ...tasks[index],
      ...data,
      lastUpdateTime: new Date().toISOString()
    };
    storage.set(TASK_KEY, tasks);
    return tasks[index];
  },

  updateStatus(id: string, status: TaskStatus): MaintenanceTask | undefined {
    const now = new Date().toISOString();
    const updates: Partial<MaintenanceTask> = { status };

    if (status === 'in_progress' && !this.getById(id)?.startTime) {
      updates.startTime = now;
    }
    if (status === 'completed') {
      updates.endTime = now;
      const task = this.getById(id);
      if (task?.startTime) {
        const start = new Date(task.startTime).getTime();
        const end = new Date(now).getTime();
        updates.actualHours = Math.round((end - start) / (1000 * 60 * 60) * 10) / 10;
      }
    }

    return this.update(id, updates);
  },

  assign(id: string, assignee: string): MaintenanceTask | undefined {
    return this.update(id, { assignee, status: 'assigned' });
  },

  delete(id: string): boolean {
    const tasks = this.getAll();
    const index = tasks.findIndex(t => t.id === id);
    if (index === -1) return false;
    tasks.splice(index, 1);
    storage.set(TASK_KEY, tasks);
    return true;
  },

  batchUpdateStatus(ids: string[], status: TaskStatus): void {
    ids.forEach(id => this.updateStatus(id, status));
  },

  calculateResponseScore(task: MaintenanceTask): number {
    const baseScore = 100;
    const urgentPenalty = task.priority === 'critical' ? 0 : task.priority === 'high' ? 20 : 40;
    const timePenalty = (task.responseTime || 0) * 5;
    return Math.max(0, baseScore - urgentPenalty - timePenalty);
  },

  calculateResponseTime(task: MaintenanceTask): number {
    if (!task.startTime) return 0;
    const start = new Date(task.startTime).getTime();
    const end = task.endTime ? new Date(task.endTime).getTime() : Date.now();
    return Math.round((end - start) / (1000 * 60 * 60) * 10) / 10;
  },

  getStats() {
    const tasks = this.getAll();
    const today = new Date().toISOString().split('T')[0];
    const todayTasks = tasks.filter(t => t.createTime.startsWith(today));
    const avgScore = tasks
      .filter(t => t.status === 'completed' && t.responseTime !== undefined)
      .reduce((sum, t, _, arr) => sum + this.calculateResponseScore(t) / arr.length, 0);
    return {
      total: tasks.length,
      todayTotal: todayTasks.length,
      pendingCount: tasks.filter(t => t.status === 'pending').length,
      inProgressCount: tasks.filter(t => t.status === 'in_progress').length,
      completedCount: tasks.filter(t => t.status === 'completed').length,
      avgResponseScore: Math.round(avgScore * 100) / 100
    };
  }
};
