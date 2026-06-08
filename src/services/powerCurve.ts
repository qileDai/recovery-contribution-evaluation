import type { PowerCurve, HourlyData } from '../types';
import { storage, generateId } from './storage';

const POWER_CURVE_KEY = 'powerCurves';

export const powerCurveService = {
  getAll(): PowerCurve[] {
    return storage.get<PowerCurve[]>(POWER_CURVE_KEY) || [];
  },

  getById(id: string): PowerCurve | undefined {
    return this.getAll().find(pc => pc.id === id);
  },

  getByArrayId(arrayId: string): PowerCurve[] {
    return this.getAll().filter(pc => pc.arrayId === arrayId);
  },

  getByDate(date: string): PowerCurve[] {
    return this.getAll().filter(pc => pc.date === date);
  },

  getByStatus(status: PowerCurve['status']): PowerCurve[] {
    return this.getAll().filter(pc => pc.status === status);
  },

  create(data: Omit<PowerCurve, 'id' | 'createTime' | 'lastUpdateTime'>): PowerCurve {
    const now = new Date().toISOString();
    const curve: PowerCurve = {
      ...data,
      id: generateId('CURVE'),
      createTime: now,
      lastUpdateTime: now
    };
    const curves = this.getAll();
    curves.push(curve);
    storage.set(POWER_CURVE_KEY, curves);
    return curve;
  },

  update(id: string, data: Partial<Omit<PowerCurve, 'id' | 'createTime'>>): PowerCurve | undefined {
    const curves = this.getAll();
    const index = curves.findIndex(pc => pc.id === id);
    if (index === -1) return undefined;
    curves[index] = {
      ...curves[index],
      ...data,
      lastUpdateTime: new Date().toISOString()
    };
    storage.set(POWER_CURVE_KEY, curves);
    return curves[index];
  },

  updateStatus(id: string, status: PowerCurve['status']): PowerCurve | undefined {
    return this.update(id, { status });
  },

  delete(id: string): boolean {
    const curves = this.getAll();
    const index = curves.findIndex(pc => pc.id === id);
    if (index === -1) return false;
    curves.splice(index, 1);
    storage.set(POWER_CURVE_KEY, curves);
    return true;
  },

  calculateDeviationRate(expected: number, actual: number): number {
    if (expected === 0) return 0;
    return Math.round(((actual - expected) / expected) * 10000) / 100;
  },

  generateHourlyData(expected: number, actual: number): HourlyData[] {
    const data: HourlyData[] = [];
    const expectedHourly = expected / 12;
    const actualHourly = actual / 12;
    for (let h = 6; h < 18; h++) {
      const factor = Math.sin((h - 6) * Math.PI / 12);
      data.push({
        hour: h,
        expected: Math.round(expectedHourly * factor * 100) / 100,
        actual: Math.round(actualHourly * factor * 100) / 100
      });
    }
    return data;
  },

  getStats() {
    const curves = this.getAll();
    const today = new Date().toISOString().split('T')[0];
    const todayCurves = curves.filter(pc => pc.date === today);
    const totalDeviation = todayCurves.reduce((sum, pc) => sum + pc.deviationRate, 0);
    return {
      total: curves.length,
      todayTotal: todayCurves.length,
      todayAvgDeviation: todayCurves.length > 0
        ? Math.round(totalDeviation / todayCurves.length * 100) / 100
        : 0,
      deviationCount: todayCurves.filter(pc => pc.deviationRate < -10).length
    };
  }
};
