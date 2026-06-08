import type { ProcessingConclusion, Evaluation, AuditStatus, ConclusionType } from '../types';
import { storage, generateId } from './storage';

const CONCLUSION_KEY = 'conclusions';

export const conclusionService = {
  getAll(): ProcessingConclusion[] {
    return storage.get<ProcessingConclusion[]>(CONCLUSION_KEY) || [];
  },

  getById(id: string): ProcessingConclusion | undefined {
    return this.getAll().find(c => c.id === id);
  },

  getByCode(code: string): ProcessingConclusion | undefined {
    return this.getAll().find(c => c.conclusionCode === code);
  },

  getByBatchId(batchId: string): ProcessingConclusion[] {
    return this.getAll().filter(c => c.batchId === batchId);
  },

  getByEventId(eventId: string): ProcessingConclusion | undefined {
    return this.getAll().find(c => c.eventId === eventId);
  },

  getByTaskId(taskId: string): ProcessingConclusion | undefined {
    return this.getAll().find(c => c.taskId === taskId);
  },

  getByAuditStatus(status: AuditStatus): ProcessingConclusion[] {
    return this.getAll().filter(c => c.auditStatus === status);
  },

  getByEvaluation(evaluation: Evaluation): ProcessingConclusion[] {
    return this.getAll().filter(c => c.evaluation === evaluation);
  },

  create(data: Omit<ProcessingConclusion, 'id' | 'conclusionCode' | 'createTime' | 'lastUpdateTime'>): ProcessingConclusion {
    const now = new Date().toISOString();
    const date = now.split('T')[0].replace(/-/g, '');
    const seq = this.getAll().filter(c => c.conclusionCode.includes(date)).length + 1;
    const conclusion: ProcessingConclusion = {
      ...data,
      id: generateId('CON'),
      conclusionCode: `CON-${date}-${seq.toString().padStart(3, '0')}`,
      createTime: now,
      lastUpdateTime: now
    };
    const conclusions = this.getAll();
    conclusions.push(conclusion);
    storage.set(CONCLUSION_KEY, conclusions);
    return conclusion;
  },

  update(id: string, data: Partial<Omit<ProcessingConclusion, 'id' | 'conclusionCode' | 'createTime'>>): ProcessingConclusion | undefined {
    const conclusions = this.getAll();
    const index = conclusions.findIndex(c => c.id === id);
    if (index === -1) return undefined;
    conclusions[index] = {
      ...conclusions[index],
      ...data,
      lastUpdateTime: new Date().toISOString()
    };
    storage.set(CONCLUSION_KEY, conclusions);
    return conclusions[index];
  },

  updateAuditStatus(id: string, status: AuditStatus): ProcessingConclusion | undefined {
    return this.update(id, { auditStatus: status });
  },

  delete(id: string): boolean {
    const conclusions = this.getAll();
    const index = conclusions.findIndex(c => c.id === id);
    if (index === -1) return false;
    conclusions.splice(index, 1);
    storage.set(CONCLUSION_KEY, conclusions);
    return true;
  },

  calculateRecoveryRate(recoveryAmount: number, expectedLoss: number): number {
    if (expectedLoss === 0) return 0;
    return Math.round(recoveryAmount / expectedLoss * 10000) / 100;
  },

  evaluateRecovery(conclusion: ProcessingConclusion): Evaluation {
    if (conclusion.recoveryRate >= 90) return 'excellent';
    if (conclusion.recoveryRate >= 70) return 'good';
    if (conclusion.recoveryRate >= 50) return 'fair';
    return 'poor';
  },

  getStats() {
    const conclusions = this.getAll();
    const totalRecovery = conclusions.reduce((sum, c) => sum + c.recoveryAmount, 0);
    const avgRecoveryRate = conclusions.length > 0
      ? Math.round(conclusions.reduce((sum, c) => sum + c.recoveryRate, 0) / conclusions.length * 100) / 100
      : 0;
    return {
      total: conclusions.length,
      totalRecovery,
      avgRecoveryRate,
      pendingAudit: conclusions.filter(c => c.auditStatus === 'pending').length,
      excellentCount: conclusions.filter(c => c.evaluation === 'excellent').length,
      goodCount: conclusions.filter(c => c.evaluation === 'good').length,
      fairCount: conclusions.filter(c => c.evaluation === 'fair').length,
      poorCount: conclusions.filter(c => c.evaluation === 'poor').length
    };
  }
};
