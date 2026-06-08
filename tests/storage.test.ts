import { describe, it, expect } from 'vitest';
import { calculateDeviationRate } from '../src/utils/deviation';
import { getWeatherWeight, isAdverseWeather } from '../src/utils/attribution';

describe('Utility Functions', () => {
  it('should calculate deviation rate', () => {
    expect(calculateDeviationRate(1000, 800)).toBe(-20);
    expect(calculateDeviationRate(0, 100)).toBe(0);
    expect(calculateDeviationRate(1000, 1200)).toBe(20);
  });

  it('should return weather weights', () => {
    expect(getWeatherWeight('sunny')).toBe(1.0);
    expect(getWeatherWeight('rainy')).toBe(0.6);
    expect(getWeatherWeight('curtailed')).toBe(0.4);
  });

  it('should identify adverse weather', () => {
    expect(isAdverseWeather('rainy')).toBe(true);
    expect(isAdverseWeather('sunny')).toBe(false);
    expect(isAdverseWeather('curtailed')).toBe(true);
  });
});
