import type { ProcessingConclusion, MaintenanceTask, DeviationEvent, PowerCurve } from '../types';

export type RecoveryPeriod = 'short' | 'medium' | 'long';

const PERIOD_HOURS: Record<RecoveryPeriod, number> = {
  short: 1,
  medium: 24,
  long: 168
};

export function calculateRecoveryAmount(
  beforeOutput: number,
  afterOutput: number
): number {
  return Math.max(0, afterOutput - beforeOutput);
}

export function calculateRecoveryRate(
  recoveryAmount: number,
  expectedLoss: number
): number {
  if (expectedLoss === 0) return 0;
  return Math.round(recoveryAmount / expectedLoss * 10000) / 100;
}

export function estimateRecoveryAmount(
  event: DeviationEvent,
  period: RecoveryPeriod = 'medium'
): { estimated: number; confidence: number; basedOn: string } {
  const hours = PERIOD_HOURS[period];
  const expectedLossPerHour = event.expectedLoss / 24;
  const estimated = expectedLossPerHour * hours * 0.8;

  let confidence = 0.8;
  let basedOn = `基于${period === 'short' ? '1小时' : period === 'medium' ? '24小时' : '1周'}周期估算`;

  if (event.severity === 'critical') {
    confidence = 0.6;
    basedOn += '，严重事件置信度降低';
  }

  if (event.attribution === 'weather') {
    confidence = 0.5;
    basedOn += '，天气因素影响不确定性';
  }

  return {
    estimated: Math.round(estimated * 100) / 100,
    confidence: Math.round(confidence * 100) / 100,
    basedOn
  };
}

export function calculateRecoveryFromTask(
  task: MaintenanceTask,
  beforeOutput: number,
  afterOutput: number
): { recoveryAmount: number; recoveryRate: number; evaluation: ProcessingConclusion['evaluation'] } {
  const recoveryAmount = calculateRecoveryAmount(beforeOutput, afterOutput);
  const expectedLoss = task.estimatedHours * 100;
  const recoveryRate = calculateRecoveryRate(recoveryAmount, expectedLoss);

  let evaluation: ProcessingConclusion['evaluation'] = 'fair';
  if (recoveryRate >= 90) evaluation = 'excellent';
  else if (recoveryRate >= 70) evaluation = 'good';
  else if (recoveryRate >= 50) evaluation = 'fair';
  else evaluation = 'poor';

  return { recoveryAmount, recoveryRate, evaluation };
}

export function compareRecoveryPerformance(
  conclusions: ProcessingConclusion[]
): { best: ProcessingConclusion | null; worst: ProcessingConclusion | null; avgRate: number } {
  if (conclusions.length === 0) {
    return { best: null, worst: null, avgRate: 0 };
  }

  const sorted = [...conclusions].sort((a, b) => b.recoveryRate - a.recoveryRate);
  const avgRate = conclusions.reduce((sum, c) => sum + c.recoveryRate, 0) / conclusions.length;

  return {
    best: sorted[0],
    worst: sorted[sorted.length - 1],
    avgRate: Math.round(avgRate * 100) / 100
  };
}

export function getRecoveryTrend(
  conclusions: ProcessingConclusion[],
  days: number = 7
): { date: string; recovery: number }[] {
  const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const filtered = conclusions.filter(c => c.createTime >= cutoff);

  const byDate: Record<string, number> = {};
  filtered.forEach(c => {
    const date = c.createTime.split('T')[0];
    byDate[date] = (byDate[date] || 0) + c.recoveryAmount;
  });

  return Object.entries(byDate)
    .map(([date, recovery]) => ({ date, recovery: Math.round(recovery * 100) / 100 }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function explainRecoveryCalculation(
  recoveryAmount: number,
  recoveryRate: number,
  evaluation: ProcessingConclusion['evaluation']
): string {
  const evalLabels = {
    excellent: '优秀',
    good: '良好',
    fair: '一般',
    poor: '较差'
  };

  let explanation = `恢复贡献量 ${recoveryAmount} kWh，恢复率 ${recoveryRate}%`;
  explanation += `，评估等级：${evalLabels[evaluation]}`;

  if (evaluation === 'excellent') {
    explanation += '。运维处理效果显著，发电能力完全恢复。';
  } else if (evaluation === 'good') {
    explanation += '。运维处理效果良好，大部分发电能力已恢复。';
  } else if (evaluation === 'fair') {
    explanation += '。运维处理效果一般，部分发电能力已恢复。';
  } else {
    explanation += '。运维处理效果较差，需要进一步分析原因。';
  }

  return explanation;
}
