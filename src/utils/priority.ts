import type { DeviationEvent, Severity } from '../types';

const PRIORITY_ORDER: Record<Severity, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3
};

export function comparePriority(a: Severity, b: Severity): number {
  return PRIORITY_ORDER[a] - PRIORITY_ORDER[b];
}

export function sortByPriority<T extends { severity: Severity }>(items: T[]): T[] {
  return [...items].sort((a, b) => comparePriority(a.severity, b.severity));
}

export function isHighPriorityEvent(event: DeviationEvent): boolean {
  return event.severity === 'critical' || event.deviationType === 'offline';
}

export function getPriorityLabel(severity: Severity): string {
  switch (severity) {
    case 'critical': return '紧急';
    case 'high': return '高';
    case 'medium': return '中';
    case 'low': return '低';
  }
}

export function getPriorityColor(severity: Severity): string {
  switch (severity) {
    case 'critical': return 'var(--color-critical)';
    case 'high': return 'var(--color-high)';
    case 'medium': return 'var(--color-medium)';
    case 'low': return 'var(--color-low)';
  }
}

export function getEventTypeLabel(type: DeviationEvent['deviationType']): string {
  switch (type) {
    case 'offline': return '逆变器离线';
    case 'power_drop': return '功率骤降';
    case 'efficiency_low': return '组件低效';
    case 'curtailed': return '限电';
  }
}

export function getStatusLabel(status: DeviationEvent['status']): string {
  switch (status) {
    case 'pending': return '待处理';
    case 'processing': return '处理中';
    case 'resolved': return '已解决';
    case 'closed': return '已关闭';
  }
}
