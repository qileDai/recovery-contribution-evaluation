import type { WeatherNote, WeatherType, DeviationEvent } from '../types';

const WEATHER_WEIGHTS: Record<WeatherType, number> = {
  sunny: 1.0,
  cloudy: 0.85,
  rainy: 0.6,
  snowy: 0.5,
  curtailed: 0.4
};

export function getWeatherWeight(type: WeatherType): number {
  return WEATHER_WEIGHTS[type];
}

export function getWeatherLabel(type: WeatherType): string {
  switch (type) {
    case 'sunny': return '晴天';
    case 'cloudy': return '多云';
    case 'rainy': return '阴雨';
    case 'snowy': return '雪天';
    case 'curtailed': return '限电';
  }
}

export function getWeatherColor(type: WeatherType): string {
  switch (type) {
    case 'sunny': return 'var(--color-sunny)';
    case 'cloudy': return 'var(--color-cloudy)';
    case 'rainy': return 'var(--color-rainy)';
    case 'snowy': return 'var(--color-snowy)';
    case 'curtailed': return 'var(--color-curtailed)';
  }
}

export function isAdverseWeather(type: WeatherType): boolean {
  return type === 'rainy' || type === 'snowy' || type === 'curtailed';
}

export function calculateAttributionWeight(
  deviceFactor: number,
  weatherFactor: number,
  weatherType: WeatherType
): { deviceWeight: number; weatherWeight: number; finalAttribution: 'device' | 'weather' | 'equal' } {
  const weatherWeight = WEATHER_WEIGHTS[weatherType];
  const deviceWeight = 1.0;

  const normalizedDevice = deviceFactor * deviceWeight;
  const normalizedWeather = weatherFactor * weatherWeight;

  if (normalizedDevice > normalizedWeather * 1.2) {
    return { deviceWeight, weatherWeight, finalAttribution: 'device' };
  }
  if (normalizedWeather > normalizedDevice * 1.2) {
    return { deviceWeight, weatherWeight, finalAttribution: 'weather' };
  }
  return { deviceWeight, weatherWeight, finalAttribution: 'equal' };
}

export function adjustAttributionForWeather(
  weatherNote: WeatherNote,
  originalAttribution: 'device' | 'weather' | 'curtailed' | 'unknown'
): 'device' | 'weather' | 'curtailed' | 'unknown' {
  if (weatherNote.weatherType === 'curtailed') {
    return 'curtailed';
  }
  if (isAdverseWeather(weatherNote.weatherType)) {
    if (originalAttribution === 'device') {
      return Math.random() > 0.5 ? 'device' : 'weather';
    }
  }
  return originalAttribution;
}

export function explainAttribution(
  event: DeviationEvent,
  weatherNote?: WeatherNote
): { reason: string; deviceWeight: number; weatherWeight: number } {
  let reason = '';
  let deviceWeight = 1.0;
  let weatherWeight = 1.0;

  if (event.deviationType === 'offline') {
    reason = '逆变器离线事件，设备因素主导';
    deviceWeight = 1.0;
    weatherWeight = 0.0;
  } else if (event.deviationType === 'curtailed') {
    reason = '限电事件，外部因素主导';
    deviceWeight = 0.0;
    weatherWeight = 1.0;
  } else if (weatherNote) {
    const weatherLabel = getWeatherLabel(weatherNote.weatherType);
    if (isAdverseWeather(weatherNote.weatherType)) {
      reason = `天气类型为${weatherLabel}，归因权重已调整（${weatherNote.attributionWeight}）`;
      weatherWeight = weatherNote.attributionWeight;
    } else {
      reason = `天气类型为${weatherLabel}，归因权重正常`;
    }
  } else {
    reason = '无天气备注，按设备因素归因';
  }

  return { reason, deviceWeight, weatherWeight };
}
