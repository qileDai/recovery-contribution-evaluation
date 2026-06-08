import type { ComponentArray, RiskLevel } from '../types';
import { storage, generateId } from './storage';

const ARRAY_KEY = 'arrays';

export const componentArrayService = {
  getAll(): ComponentArray[] {
    return storage.get<ComponentArray[]>(ARRAY_KEY) || [];
  },

  getById(id: string): ComponentArray | undefined {
    return this.getAll().find(a => a.id === id);
  },

  getByCode(code: string): ComponentArray | undefined {
    return this.getAll().find(a => a.code === code);
  },

  getByRiskLevel(riskLevel: RiskLevel): ComponentArray[] {
    return this.getAll().filter(a => a.riskLevel === riskLevel);
  },

  create(data: Omit<ComponentArray, 'id' | 'code' | 'createTime' | 'lastUpdateTime'>): ComponentArray {
    const now = new Date().toISOString();
    const existing = this.getAll().filter(a => a.code.startsWith('ARR-'));
    const seq = existing.length > 0
      ? Math.max(...existing.map(a => parseInt(a.code.split('-')[1]))) + 1
      : 1;
    const array: ComponentArray = {
      ...data,
      id: generateId('ARR'),
      code: `ARR-${seq.toString().padStart(3, '0')}`,
      createTime: now,
      lastUpdateTime: now
    };
    const arrays = this.getAll();
    arrays.push(array);
    storage.set(ARRAY_KEY, arrays);
    return array;
  },

  update(id: string, data: Partial<Omit<ComponentArray, 'id' | 'code' | 'createTime'>>): ComponentArray | undefined {
    const arrays = this.getAll();
    const index = arrays.findIndex(a => a.id === id);
    if (index === -1) return undefined;
    arrays[index] = {
      ...arrays[index],
      ...data,
      lastUpdateTime: new Date().toISOString()
    };
    storage.set(ARRAY_KEY, arrays);
    return arrays[index];
  },

  updateRiskLevel(id: string, riskLevel: RiskLevel): ComponentArray | undefined {
    return this.update(id, { riskLevel });
  },

  delete(id: string): boolean {
    const arrays = this.getAll();
    const index = arrays.findIndex(a => a.id === id);
    if (index === -1) return false;
    arrays.splice(index, 1);
    storage.set(ARRAY_KEY, arrays);
    return true;
  },

  calculateHealthScore(array: ComponentArray): number {
    const efficiencyWeight = 0.4;
    const riskWeight = 0.3;
    const maintenanceWeight = 0.3;

    const efficiencyScore = array.currentEfficiency;
    const riskScore = array.riskLevel === 'critical' ? 20
      : array.riskLevel === 'high' ? 50
      : array.riskLevel === 'medium' ? 75
      : 95;

    let maintenanceScore = 100;
    if (array.lastMaintenanceDate) {
      const daysSince = Math.floor(
        (Date.now() - new Date(array.lastMaintenanceDate).getTime()) / (1000 * 60 * 60 * 24)
      );
      if (daysSince > 90) maintenanceScore = 30;
      else if (daysSince > 60) maintenanceScore = 60;
      else if (daysSince > 30) maintenanceScore = 80;
    }

    return Math.round(
      efficiencyScore * efficiencyWeight +
      riskScore * riskWeight +
      maintenanceScore * maintenanceWeight
    );
  },

  getStats() {
    const arrays = this.getAll();
    return {
      total: arrays.length,
      totalCapacity: arrays.reduce((sum, a) => sum + a.capacity, 0),
      avgEfficiency: arrays.length > 0
        ? Math.round(arrays.reduce((sum, a) => sum + a.currentEfficiency, 0) / arrays.length * 100) / 100
        : 0,
      avgHealthScore: arrays.length > 0
        ? Math.round(arrays.reduce((sum, a) => sum + this.calculateHealthScore(a), 0) / arrays.length)
        : 0,
      criticalCount: arrays.filter(a => a.riskLevel === 'critical').length,
      highCount: arrays.filter(a => a.riskLevel === 'high').length
    };
  }
};
