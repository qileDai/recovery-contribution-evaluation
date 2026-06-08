import type { WeatherNote, WeatherType } from '../types';
import { storage, generateId } from './storage';

const WEATHER_KEY = 'weatherNotes';

const WEATHER_WEIGHTS: Record<WeatherType, number> = {
  sunny: 1.0,
  cloudy: 0.85,
  rainy: 0.6,
  snowy: 0.5,
  curtailed: 0.4
};

export const weatherService = {
  getAll(): WeatherNote[] {
    return storage.get<WeatherNote[]>(WEATHER_KEY) || [];
  },

  getById(id: string): WeatherNote | undefined {
    return this.getAll().find(wn => wn.id === id);
  },

  getByDate(date: string): WeatherNote | undefined {
    return this.getAll().find(wn => wn.date === date);
  },

  getByStatus(status: WeatherNote['status']): WeatherNote[] {
    return this.getAll().filter(wn => wn.status === status);
  },

  getByWeatherType(type: WeatherType): WeatherNote[] {
    return this.getAll().filter(wn => wn.weatherType === type);
  },

  create(data: Omit<WeatherNote, 'id' | 'createTime' | 'lastUpdateTime' | 'attributionWeight'>): WeatherNote {
    const now = new Date().toISOString();
    const weatherNote: WeatherNote = {
      ...data,
      id: generateId('WEATHER'),
      attributionWeight: WEATHER_WEIGHTS[data.weatherType],
      createTime: now,
      lastUpdateTime: now
    };
    const notes = this.getAll();
    notes.push(weatherNote);
    storage.set(WEATHER_KEY, notes);
    return weatherNote;
  },

  update(id: string, data: Partial<Omit<WeatherNote, 'id' | 'createTime'>>): WeatherNote | undefined {
    const notes = this.getAll();
    const index = notes.findIndex(wn => wn.id === id);
    if (index === -1) return undefined;
    const updated = {
      ...notes[index],
      ...data,
      lastUpdateTime: new Date().toISOString()
    };
    if (data.weatherType) {
      updated.attributionWeight = WEATHER_WEIGHTS[data.weatherType];
    }
    notes[index] = updated;
    storage.set(WEATHER_KEY, notes);
    return notes[index];
  },

  updateStatus(id: string, status: WeatherNote['status']): WeatherNote | undefined {
    return this.update(id, { status });
  },

  adjustAttributionWeight(id: string, weight: number): WeatherNote | undefined {
    return this.update(id, { attributionWeight: weight });
  },

  delete(id: string): boolean {
    const notes = this.getAll();
    const index = notes.findIndex(wn => wn.id === id);
    if (index === -1) return false;
    notes.splice(index, 1);
    storage.set(WEATHER_KEY, notes);
    return true;
  },

  batchAdjustWeight(ids: string[], weatherType: WeatherType): void {
    const notes = this.getAll();
    const weight = WEATHER_WEIGHTS[weatherType];
    ids.forEach(id => {
      const note = notes.find(n => n.id === id);
      if (note) {
        note.attributionWeight = weight;
        note.weatherType = weatherType;
        note.lastUpdateTime = new Date().toISOString();
      }
    });
    storage.set(WEATHER_KEY, notes);
  },

  getWeatherWeight(type: WeatherType): number {
    return WEATHER_WEIGHTS[type];
  },

  getStats() {
    const notes = this.getAll();
    const today = new Date().toISOString().split('T')[0];
    const todayNotes = notes.filter(n => n.date === today);
    return {
      total: notes.length,
      todayActive: todayNotes.filter(n => n.status === 'active').length,
      rainyCount: notes.filter(n => n.weatherType === 'rainy').length,
      curtailedCount: notes.filter(n => n.weatherType === 'curtailed').length
    };
  }
};
