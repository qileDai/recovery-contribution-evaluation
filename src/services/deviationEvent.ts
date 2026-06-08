import type { DeviationEvent, Severity, EventStatus, AttributionType } from '../types';
import { storage, generateId } from './storage';

const EVENT_KEY = 'deviationEvents';

const PRIORITY_ORDER: Record<Severity, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3
};

export const deviationEventService = {
  getAll(): DeviationEvent[] {
    return storage.get<DeviationEvent[]>(EVENT_KEY) || [];
  },

  getById(id: string): DeviationEvent | undefined {
    return this.getAll().find(e => e.id === id);
  },

  getByCode(code: string): DeviationEvent | undefined {
    return this.getAll().find(e => e.eventCode === code);
  },

  getByArrayId(arrayId: string): DeviationEvent[] {
    return this.getAll().filter(e => e.arrayId === arrayId);
  },

  getByInverterId(inverterId: string): DeviationEvent[] {
    return this.getAll().filter(e => e.inverterId === inverterId);
  },

  getByStatus(status: EventStatus): DeviationEvent[] {
    return this.getAll().filter(e => e.status === status);
  },

  getBySeverity(severity: Severity): DeviationEvent[] {
    return this.getAll().filter(e => e.severity === severity);
  },

  getSortedByPriority(): DeviationEvent[] {
    return [...this.getAll()].sort((a, b) => {
      if (PRIORITY_ORDER[a.severity] !== PRIORITY_ORDER[b.severity]) {
        return PRIORITY_ORDER[a.severity] - PRIORITY_ORDER[b.severity];
      }
      return new Date(a.timeWindow.start).getTime() - new Date(b.timeWindow.start).getTime();
    });
  },

  create(data: Omit<DeviationEvent, 'id' | 'eventCode' | 'createTime' | 'lastUpdateTime'>): DeviationEvent {
    const now = new Date().toISOString();
    const date = now.split('T')[0].replace(/-/g, '');
    const seq = this.getAll().filter(e => e.eventCode.includes(date)).length + 1;
    const event: DeviationEvent = {
      ...data,
      id: generateId('DEV'),
      eventCode: `DEV-${date}-${seq.toString().padStart(3, '0')}`,
      createTime: now,
      lastUpdateTime: now
    };
    const events = this.getAll();
    events.push(event);
    storage.set(EVENT_KEY, events);
    return event;
  },

  update(id: string, data: Partial<Omit<DeviationEvent, 'id' | 'eventCode' | 'createTime'>>): DeviationEvent | undefined {
    const events = this.getAll();
    const index = events.findIndex(e => e.id === id);
    if (index === -1) return undefined;
    events[index] = {
      ...events[index],
      ...data,
      lastUpdateTime: new Date().toISOString()
    };
    storage.set(EVENT_KEY, events);
    return events[index];
  },

  updateStatus(id: string, status: EventStatus): DeviationEvent | undefined {
    return this.update(id, { status });
  },

  updateAttribution(id: string, attribution: AttributionType): DeviationEvent | undefined {
    return this.update(id, { attribution });
  },

  delete(id: string): boolean {
    const events = this.getAll();
    const index = events.findIndex(e => e.id === id);
    if (index === -1) return false;
    events.splice(index, 1);
    storage.set(EVENT_KEY, events);
    return true;
  },

  batchUpdateStatus(ids: string[], status: EventStatus): void {
    const events = this.getAll();
    ids.forEach(id => {
      const event = events.find(e => e.id === id);
      if (event) {
        event.status = status;
        event.lastUpdateTime = new Date().toISOString();
      }
    });
    storage.set(EVENT_KEY, events);
  },

  calculateTotalLoss(events: DeviationEvent[]): { expected: number; actual: number } {
    return events.reduce((acc, e) => ({
      expected: acc.expected + e.expectedLoss,
      actual: acc.actual + e.actualLoss
    }), { expected: 0, actual: 0 });
  },

  getStats() {
    const events = this.getAll();
    const today = new Date().toISOString().split('T')[0];
    const todayEvents = events.filter(e => e.timeWindow.start.startsWith(today));
    const losses = this.calculateTotalLoss(todayEvents);
    return {
      total: events.length,
      todayTotal: todayEvents.length,
      pendingCount: events.filter(e => e.status === 'pending').length,
      processingCount: events.filter(e => e.status === 'processing').length,
      criticalCount: todayEvents.filter(e => e.severity === 'critical').length,
      todayExpectedLoss: losses.expected,
      todayActualLoss: losses.actual
    };
  }
};
