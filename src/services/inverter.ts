import type { Inverter } from '../types';
import { storage, generateId } from './storage';

const INVERTER_KEY = 'inverters';

export const inverterService = {
  getAll(): Inverter[] {
    return storage.get<Inverter[]>(INVERTER_KEY) || [];
  },

  getById(id: string): Inverter | undefined {
    return this.getAll().find(inv => inv.id === id);
  },

  getByArrayId(arrayId: string): Inverter[] {
    return this.getAll().filter(inv => inv.arrayId === arrayId);
  },

  getByStatus(status: Inverter['status']): Inverter[] {
    return this.getAll().filter(inv => inv.status === status);
  },

  create(data: Omit<Inverter, 'id' | 'createTime' | 'lastUpdateTime'>): Inverter {
    const now = new Date().toISOString();
    const inverter: Inverter = {
      ...data,
      id: generateId('INV'),
      createTime: now,
      lastUpdateTime: now
    };
    const inverters = this.getAll();
    inverters.push(inverter);
    storage.set(INVERTER_KEY, inverters);
    return inverter;
  },

  update(id: string, data: Partial<Omit<Inverter, 'id' | 'createTime'>>): Inverter | undefined {
    const inverters = this.getAll();
    const index = inverters.findIndex(inv => inv.id === id);
    if (index === -1) return undefined;
    inverters[index] = {
      ...inverters[index],
      ...data,
      lastUpdateTime: new Date().toISOString()
    };
    storage.set(INVERTER_KEY, inverters);
    return inverters[index];
  },

  updateStatus(id: string, status: Inverter['status']): Inverter | undefined {
    return this.update(id, { status });
  },

  delete(id: string): boolean {
    const inverters = this.getAll();
    const index = inverters.findIndex(inv => inv.id === id);
    if (index === -1) return false;
    inverters.splice(index, 1);
    storage.set(INVERTER_KEY, inverters);
    return true;
  },

  batchUpdateStatus(ids: string[], status: Inverter['status']): void {
    const inverters = this.getAll();
    ids.forEach(id => {
      const inv = inverters.find(i => i.id === id);
      if (inv) {
        inv.status = status;
        inv.lastUpdateTime = new Date().toISOString();
      }
    });
    storage.set(INVERTER_KEY, inverters);
  },

  getStats() {
    const inverters = this.getAll();
    return {
      total: inverters.length,
      online: inverters.filter(i => i.status === 'online').length,
      offline: inverters.filter(i => i.status === 'offline').length,
      maintenance: inverters.filter(i => i.status === 'maintenance').length,
      fault: inverters.filter(i => i.status === 'fault').length
    };
  }
};
