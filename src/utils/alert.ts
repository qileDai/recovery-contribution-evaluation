import type { PowerCurve, DeviationEvent, MaintenanceTask, Alert, Inverter } from '../types';

export function checkDeviationAlert(curve: PowerCurve): Alert | null {
  if (curve.deviationRate < -20) {
    return {
      level: 'critical',
      message: '严重发电偏差',
      hitReason: `偏差率 ${curve.deviationRate}% 超过 -20% 阈值`
    };
  }
  if (curve.deviationRate < -10) {
    return {
      level: 'warning',
      message: '发电偏差预警',
      hitReason: `偏差率 ${curve.deviationRate}% 超过 -10% 阈值`
    };
  }
  return null;
}

export function checkInverterAlert(inverter: Inverter): Alert | null {
  if (inverter.status === 'offline') {
    return {
      level: 'critical',
      message: '逆变器离线',
      hitReason: `逆变器 ${inverter.name} 当前状态为离线`,
      entityId: inverter.id,
      entityType: 'Inverter'
    };
  }
  if (inverter.status === 'fault') {
    return {
      level: 'critical',
      message: '逆变器故障',
      hitReason: `逆变器 ${inverter.name} 当前状态为故障`,
      entityId: inverter.id,
      entityType: 'Inverter'
    };
  }
  if (inverter.todayGeneration === 0 && inverter.status === 'online') {
    return {
      level: 'warning',
      message: '发电量异常',
      hitReason: `逆变器 ${inverter.name} 状态在线但今日发电量为 0`,
      entityId: inverter.id,
      entityType: 'Inverter'
    };
  }
  return null;
}

export function checkTaskResponseAlert(task: MaintenanceTask): Alert | null {
  if (task.status === 'pending' && task.priority === 'critical') {
    const hoursSinceCreate = (Date.now() - new Date(task.createTime).getTime()) / (1000 * 60 * 60);
    if (hoursSinceCreate > 2) {
      return {
        level: 'critical',
        message: '紧急任务响应超时',
        hitReason: `紧急任务 ${task.name} 已超时 ${Math.round(hoursSinceCreate)} 小时未响应`,
        entityId: task.id,
        entityType: 'MaintenanceTask'
      };
    }
  }
  if (task.status === 'in_progress' && task.estimatedHours) {
    const startTime = task.startTime ? new Date(task.startTime).getTime() : Date.now();
    const elapsed = (Date.now() - startTime) / (1000 * 60 * 60);
    if (elapsed > task.estimatedHours * 1.5) {
      return {
        level: 'warning',
        message: '任务执行超时',
        hitReason: `任务 ${task.name} 已执行 ${Math.round(elapsed)} 小时，超过预计 ${task.estimatedHours} 小时的 150%`,
        entityId: task.id,
        entityType: 'MaintenanceTask'
      };
    }
  }
  return null;
}

export function checkEventSeverityEscalation(event: DeviationEvent): Alert | null {
  if (event.severity === 'critical' && event.status === 'pending') {
    const hoursSinceCreate = (Date.now() - new Date(event.createTime).getTime()) / (1000 * 60 * 60);
    if (hoursSinceCreate > 4) {
      return {
        level: 'critical',
        message: '严重事件未处理',
        hitReason: `严重偏差事件 ${event.eventCode} 已超过 4 小时处于待处理状态`,
        entityId: event.id,
        entityType: 'DeviationEvent'
      };
    }
  }
  return null;
}

export function checkArrayEfficiencyAlert(
  currentEfficiency: number,
  riskLevel: DeviationEvent['severity']
): Alert | null {
  if (currentEfficiency < 60) {
    return {
      level: 'critical',
      message: '方阵效率严重不足',
      hitReason: `方阵当前效率 ${currentEfficiency}% 低于 60% 阈值`
    };
  }
  if (currentEfficiency < 75) {
    return {
      level: 'warning',
      message: '方阵效率偏低',
      hitReason: `方阵当前效率 ${currentEfficiency}% 低于 75% 阈值`
    };
  }
  return null;
}

export function getAlertColor(level: Alert['level']): string {
  switch (level) {
    case 'critical': return 'var(--color-critical)';
    case 'warning': return 'var(--color-warning)';
    case 'info': return 'var(--color-info)';
  }
}

export function getAlertBgColor(level: Alert['level']): string {
  switch (level) {
    case 'critical': return 'var(--color-critical-bg)';
    case 'warning': return 'var(--color-warning-bg)';
    case 'info': return 'var(--color-info-bg)';
  }
}
