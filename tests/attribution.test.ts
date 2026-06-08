import { describe, it, expect } from 'vitest';
import { calculateAttributionWeight, getWeatherLabel, getWeatherWeight, isAdverseWeather } from '../src/utils/attribution';
import type { WeatherNote } from '../src/types';

describe('Attribution Calculation', () => {
  it('should calculate attribution weight correctly', () => {
    const result = calculateAttributionWeight(1000, 800, 'sunny');
    expect(result.deviceWeight).toBe(1.0);
    expect(result.weatherWeight).toBe(1.0);
    expect(['device', 'weather', 'equal']).toContain(result.finalAttribution);
  });

  it('should return correct weather label', () => {
    expect(getWeatherLabel('sunny')).toBe('晴天');
    expect(getWeatherLabel('rainy')).toBe('阴雨');
    expect(getWeatherLabel('curtailed')).toBe('限电');
  });

  it('should return correct weather weight', () => {
    expect(getWeatherWeight('sunny')).toBe(1.0);
    expect(getWeatherWeight('rainy')).toBe(0.6);
    expect(getWeatherWeight('curtailed')).toBe(0.4);
  });

  it('should identify adverse weather correctly', () => {
    expect(isAdverseWeather('rainy')).toBe(true);
    expect(isAdverseWeather('sunny')).toBe(false);
    expect(isAdverseWeather('curtailed')).toBe(true);
  });
});
