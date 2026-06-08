import type { AuditLog } from '../types';
import { storage, generateId } from './storage';

const LOG_KEY = 'auditLogs';

export const auditLogService = {
  getAll(): AuditLog[] {
    return storage.get<AuditLog[]>(LOG_KEY) || [];
  },

  getById(id: string): AuditLog | undefined {
    return this.getAll().find(l => l.id === id);
  },

  getByEntityType(entityType: string): AuditLog[] {
    return this.getAll().filter(l => l.entityType === entityType);
  },

  getByEntityId(entityId: string): AuditLog[] {
    return this.getAll().filter(l => l.entityId === entityId);
  },

  getByOperator(operator: string): AuditLog[] {
    return this.getAll().filter(l => l.operator === operator);
  },

  getByDateRange(start: string, end: string): AuditLog[] {
    return this.getAll().filter(l => {
      const timestamp = l.timestamp;
      return timestamp >= start && timestamp <= end;
    });
  },

  create(data: Omit<AuditLog, 'id' | 'timestamp'>): AuditLog {
    const log: AuditLog = {
      ...data,
      id: generateId('LOG'),
      timestamp: new Date().toISOString()
    };
    const logs = this.getAll();
    logs.unshift(log);
    storage.set(LOG_KEY, logs);
    return log;
  },

  logAction(action: string, entityType: string, entityId: string, entityName: string, operator: string, details: string): AuditLog {
    return this.create({ action, entityType, entityId, entityName, operator, details });
  },

  getByTimeRange(hours: number): AuditLog[] {
    const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
    return this.getAll().filter(l => l.timestamp >= cutoff);
  },

  getStats() {
    const logs = this.getAll();
    const today = new Date().toISOString().split('T')[0];
    const todayLogs = logs.filter(l => l.timestamp.startsWith(today));
    return {
      total: logs.length,
      todayTotal: todayLogs.length,
      entityTypes: [...new Set(logs.map(l => l.entityType))],
      operators: [...new Set(logs.map(l => l.operator))]
    };
  },

  exportLogs(format: 'json' | 'csv'): string {
    const logs = this.getAll();
    if (format === 'json') {
      return JSON.stringify(logs, null, 2);
    }
    const headers = ['ID', '时间', '操作', '实体类型', '实体ID', '实体名称', '操作人', '详情'];
    const rows = logs.map(l => [
      l.id,
      l.timestamp,
      l.action,
      l.entityType,
      l.entityId,
      l.entityName,
      l.operator,
      l.details
    ]);
    return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  },

  clear(): void {
    storage.set(LOG_KEY, []);
  }
};
