import type {
  Inverter,
  PowerCurve,
  WeatherNote,
  DeviationEvent,
  MaintenanceTask,
  ComponentArray,
  ProcessingConclusion,
  AuditLog
} from '../types';

const now = new Date().toISOString();
const today = new Date().toISOString().split('T')[0];

export const seedArrays: ComponentArray[] = [
  {
    id: 'ARR-001',
    code: 'ARR-001',
    name: '大兴场站A区',
    location: '北京市大兴区',
    capacity: 5000,
    riskLevel: 'high',
    inverterCount: 12,
    currentEfficiency: 78.5,
    healthScore: 82,
    lastMaintenanceDate: '2024-05-10',
    lastUpdateTime: now,
    createTime: '2024-01-01T00:00:00Z'
  },
  {
    id: 'ARR-002',
    code: 'ARR-002',
    name: '大兴场站B区',
    location: '北京市大兴区',
    capacity: 4800,
    riskLevel: 'medium',
    inverterCount: 10,
    currentEfficiency: 85.2,
    healthScore: 90,
    lastMaintenanceDate: '2024-05-15',
    lastUpdateTime: now,
    createTime: '2024-01-01T00:00:00Z'
  },
  {
    id: 'ARR-003',
    code: 'ARR-003',
    name: '安定场站C区',
    location: '北京市安定区',
    capacity: 5200,
    riskLevel: 'critical',
    inverterCount: 14,
    currentEfficiency: 65.3,
    healthScore: 58,
    lastMaintenanceDate: '2024-04-20',
    lastUpdateTime: now,
    createTime: '2024-01-01T00:00:00Z'
  },
  {
    id: 'ARR-004',
    code: 'ARR-004',
    name: '安定场站D区',
    location: '北京市安定区',
    capacity: 3500,
    riskLevel: 'low',
    inverterCount: 8,
    currentEfficiency: 91.8,
    healthScore: 95,
    lastMaintenanceDate: '2024-05-18',
    lastUpdateTime: now,
    createTime: '2024-01-01T00:00:00Z'
  }
];

export const seedInverters: Inverter[] = [
  {
    id: 'INV-001',
    code: 'INV-001',
    name: '大兴场站#1主逆变器',
    status: 'offline',
    arrayId: 'ARR-001',
    power: 500,
    todayGeneration: 0,
    lastUpdateTime: now,
    createTime: '2024-01-01T00:00:00Z'
  },
  {
    id: 'INV-002',
    code: 'INV-002',
    name: '大兴场站#2主逆变器',
    status: 'online',
    arrayId: 'ARR-001',
    power: 500,
    todayGeneration: 3250.5,
    lastUpdateTime: now,
    createTime: '2024-01-01T00:00:00Z'
  },
  {
    id: 'INV-003',
    code: 'INV-003',
    name: '大兴场站#3主逆变器',
    status: 'maintenance',
    arrayId: 'ARR-002',
    power: 480,
    todayGeneration: 1850.2,
    lastUpdateTime: now,
    createTime: '2024-01-01T00:00:00Z'
  },
  {
    id: 'INV-004',
    code: 'INV-004',
    name: '安定场站#1主逆变器',
    status: 'fault',
    arrayId: 'ARR-003',
    power: 520,
    todayGeneration: 890.3,
    lastUpdateTime: now,
    createTime: '2024-01-01T00:00:00Z'
  },
  {
    id: 'INV-005',
    code: 'INV-005',
    name: '安定场站#2主逆变器',
    status: 'online',
    arrayId: 'ARR-003',
    power: 520,
    todayGeneration: 4105.8,
    lastUpdateTime: now,
    createTime: '2024-01-01T00:00:00Z'
  },
  {
    id: 'INV-006',
    code: 'INV-006',
    name: '安定场站#3主逆变器',
    status: 'online',
    arrayId: 'ARR-004',
    power: 350,
    todayGeneration: 2890.4,
    lastUpdateTime: now,
    createTime: '2024-01-01T00:00:00Z'
  },
  {
    id: 'INV-007',
    code: 'INV-007',
    name: '大兴场站#4备用逆变器',
    status: 'online',
    arrayId: 'ARR-001',
    power: 250,
    todayGeneration: 1650.0,
    lastUpdateTime: now,
    createTime: '2024-01-01T00:00:00Z'
  },
  {
    id: 'INV-008',
    code: 'INV-008',
    name: '大兴场站#5备用逆变器',
    status: 'offline',
    arrayId: 'ARR-002',
    power: 250,
    todayGeneration: 0,
    lastUpdateTime: now,
    createTime: '2024-01-01T00:00:00Z'
  }
];

export const seedPowerCurves: PowerCurve[] = [
  {
    id: 'CURVE-001',
    date: today,
    arrayId: 'ARR-001',
    arrayName: '大兴场站A区',
    expectedOutput: 4500,
    actualOutput: 3250.5,
    deviationRate: -27.77,
    peakHour: 6.5,
    curveData: generateHourlyData(4500, 3250.5),
    status: 'deviation',
    lastUpdateTime: now,
    createTime: '2024-01-01T00:00:00Z'
  },
  {
    id: 'CURVE-002',
    date: today,
    arrayId: 'ARR-002',
    arrayName: '大兴场站B区',
    expectedOutput: 4200,
    actualOutput: 1850.2,
    deviationRate: -55.95,
    peakHour: 4.2,
    curveData: generateHourlyData(4200, 1850.2),
    status: 'warning',
    lastUpdateTime: now,
    createTime: '2024-01-01T00:00:00Z'
  },
  {
    id: 'CURVE-003',
    date: today,
    arrayId: 'ARR-003',
    arrayName: '安定场站C区',
    expectedOutput: 4800,
    actualOutput: 4996.1,
    deviationRate: 4.08,
    peakHour: 7.8,
    curveData: generateHourlyData(4800, 4996.1),
    status: 'normal',
    lastUpdateTime: now,
    createTime: '2024-01-01T00:00:00Z'
  },
  {
    id: 'CURVE-004',
    date: today,
    arrayId: 'ARR-004',
    arrayName: '安定场站D区',
    expectedOutput: 3200,
    actualOutput: 2890.4,
    deviationRate: -9.68,
    peakHour: 6.2,
    curveData: generateHourlyData(3200, 2890.4),
    status: 'normal',
    lastUpdateTime: now,
    createTime: '2024-01-01T00:00:00Z'
  },
  {
    id: 'CURVE-005',
    date: '2024-05-20',
    arrayId: 'ARR-001',
    arrayName: '大兴场站A区',
    expectedOutput: 4500,
    actualOutput: 4200,
    deviationRate: -6.67,
    peakHour: 6.8,
    curveData: generateHourlyData(4500, 4200),
    status: 'normal',
    lastUpdateTime: now,
    createTime: '2024-01-01T00:00:00Z'
  }
];

function generateHourlyData(expected: number, actual: number) {
  const data = [];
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
}

export const seedWeatherNotes: WeatherNote[] = [
  {
    id: 'WEATHER-001',
    date: today,
    weatherType: 'sunny',
    temperature: 28,
    irradiance: 892,
    responsible: '张运维',
    notes: '今日光照充足，适宜发电',
    attributionWeight: 1.0,
    status: 'active',
    lastUpdateTime: now,
    createTime: '2024-05-20T08:00:00Z'
  },
  {
    id: 'WEATHER-002',
    date: '2024-05-21',
    weatherType: 'cloudy',
    temperature: 24,
    irradiance: 650,
    responsible: '李分析',
    notes: '多云天气，辐照度有所下降',
    attributionWeight: 0.85,
    status: 'active',
    lastUpdateTime: now,
    createTime: '2024-05-21T08:00:00Z'
  },
  {
    id: 'WEATHER-003',
    date: '2024-05-22',
    weatherType: 'rainy',
    temperature: 20,
    irradiance: 320,
    responsible: '王技师',
    notes: '阴雨天气，组件表面有积水，需关注发电量',
    attributionWeight: 0.6,
    status: 'active',
    lastUpdateTime: now,
    createTime: '2024-05-22T08:00:00Z'
  },
  {
    id: 'WEATHER-004',
    date: '2024-05-23',
    weatherType: 'curtailed',
    temperature: 30,
    irradiance: 920,
    responsible: '赵主管',
    notes: '电网限电通知，预计损失15%发电量',
    attributionWeight: 0.4,
    status: 'archived',
    lastUpdateTime: now,
    createTime: '2024-05-23T08:00:00Z'
  }
];

export const seedDeviationEvents: DeviationEvent[] = [
  {
    id: 'DEV-20240520-001',
    eventCode: 'DEV-20240520-001',
    timeWindow: { start: '2024-05-20T08:30:00Z', end: '2024-05-20T14:45:00Z' },
    arrayId: 'ARR-001',
    arrayName: '大兴场站A区',
    inverterId: 'INV-001',
    inverterName: '大兴场站#1主逆变器',
    deviationType: 'offline',
    severity: 'critical',
    expectedLoss: 2800,
    actualLoss: 2650,
    attribution: 'device',
    status: 'closed',
    lastUpdateTime: now,
    createTime: '2024-05-20T15:00:00Z'
  },
  {
    id: 'DEV-20240521-001',
    eventCode: 'DEV-20240521-001',
    timeWindow: { start: '2024-05-21T09:00:00Z', end: '2024-05-21T16:00:00Z' },
    arrayId: 'ARR-002',
    arrayName: '大兴场站B区',
    inverterId: 'INV-003',
    inverterName: '大兴场站#3主逆变器',
    deviationType: 'efficiency_low',
    severity: 'high',
    expectedLoss: 1500,
    actualLoss: 1350,
    attribution: 'device',
    status: 'pending',
    lastUpdateTime: now,
    createTime: '2024-05-21T16:30:00Z'
  },
  {
    id: 'DEV-20240522-001',
    eventCode: 'DEV-20240522-001',
    timeWindow: { start: '2024-05-22T10:00:00Z', end: '2024-05-22T15:00:00Z' },
    arrayId: 'ARR-003',
    arrayName: '安定场站C区',
    inverterId: 'INV-004',
    inverterName: '安定场站#1主逆变器',
    deviationType: 'power_drop',
    severity: 'critical',
    expectedLoss: 2200,
    actualLoss: 1980,
    attribution: 'device',
    status: 'processing',
    lastUpdateTime: now,
    createTime: '2024-05-22T15:30:00Z'
  },
  {
    id: 'DEV-20240523-001',
    eventCode: 'DEV-20240523-001',
    timeWindow: { start: '2024-05-23T08:00:00Z', end: '2024-05-23T18:00:00Z' },
    arrayId: 'ARR-001',
    arrayName: '大兴场站A区',
    inverterId: 'INV-002',
    inverterName: '大兴场站#2主逆变器',
    deviationType: 'curtailed',
    severity: 'high',
    expectedLoss: 3500,
    actualLoss: 2975,
    attribution: 'curtailed',
    status: 'resolved',
    lastUpdateTime: now,
    createTime: '2024-05-23T18:30:00Z'
  },
  {
    id: 'DEV-20240524-001',
    eventCode: 'DEV-20240524-001',
    timeWindow: { start: '2024-05-24T06:00:00Z', end: '2024-05-24T18:00:00Z' },
    arrayId: 'ARR-004',
    arrayName: '安定场站D区',
    inverterId: 'INV-006',
    inverterName: '安定场站#3主逆变器',
    deviationType: 'efficiency_low',
    severity: 'medium',
    expectedLoss: 800,
    actualLoss: 720,
    attribution: 'weather',
    status: 'pending',
    lastUpdateTime: now,
    createTime: '2024-05-24T19:00:00Z'
  },
  {
    id: 'DEV-20240525-001',
    eventCode: 'DEV-20240525-001',
    timeWindow: { start: '2024-05-25T07:00:00Z', end: '2024-05-25T12:00:00Z' },
    arrayId: 'ARR-002',
    arrayName: '大兴场站B区',
    inverterId: 'INV-008',
    inverterName: '大兴场站#5备用逆变器',
    deviationType: 'offline',
    severity: 'critical',
    expectedLoss: 1200,
    actualLoss: 1200,
    attribution: 'device',
    status: 'pending',
    lastUpdateTime: now,
    createTime: '2024-05-25T12:30:00Z'
  }
];

export const seedMaintenanceTasks: MaintenanceTask[] = [
  {
    id: 'MT-20240520-001',
    taskCode: 'MT-20240520-001',
    name: '大兴场站#1逆变器离线抢修',
    type: 'inverter_fix',
    priority: 'critical',
    arrayId: 'ARR-001',
    arrayName: '大兴场站A区',
    inverterId: 'INV-001',
    inverterName: '大兴场站#1主逆变器',
    assignee: '王技师',
    estimatedHours: 4,
    actualHours: 3.5,
    startTime: '2024-05-20T15:00:00Z',
    endTime: '2024-05-20T18:30:00Z',
    notes: '逆变器IGBT模块损坏，已更换备用模块',
    status: 'completed',
    responseTime: 0.5,
    lastUpdateTime: now,
    createTime: '2024-05-20T14:50:00Z'
  },
  {
    id: 'MT-20240521-001',
    taskCode: 'MT-20240521-001',
    name: '大兴场站B区组件方阵清洗',
    type: 'array_clean',
    priority: 'high',
    arrayId: 'ARR-002',
    arrayName: '大兴场站B区',
    assignee: '李外勤',
    estimatedHours: 6,
    startTime: '2024-05-22T08:00:00Z',
    notes: '组件表面积尘严重，影响发电效率',
    status: 'assigned',
    responseTime: 12,
    lastUpdateTime: now,
    createTime: '2024-05-21T17:00:00Z'
  },
  {
    id: 'MT-20240522-001',
    taskCode: 'MT-20240522-001',
    name: '安定场站#1逆变器功率调校',
    type: 'inverter_fix',
    priority: 'critical',
    arrayId: 'ARR-003',
    arrayName: '安定场站C区',
    inverterId: 'INV-004',
    inverterName: '安定场站#1主逆变器',
    assignee: '张运维',
    estimatedHours: 3,
    notes: '逆变器功率输出异常，需现场检查',
    status: 'pending',
    lastUpdateTime: now,
    createTime: '2024-05-22T16:00:00Z'
  },
  {
    id: 'MT-20240523-001',
    taskCode: 'MT-20240523-001',
    name: '大兴场站定期巡检',
    type: 'inspection',
    priority: 'medium',
    arrayId: 'ARR-001',
    arrayName: '大兴场站A区',
    assignee: '赵主管',
    estimatedHours: 8,
    notes: '月度定期巡检，包括支架紧固、接线检查',
    status: 'in_progress',
    startTime: '2024-05-23T08:00:00Z',
    responseTime: 24,
    lastUpdateTime: now,
    createTime: '2024-05-20T10:00:00Z'
  },
  {
    id: 'MT-20240524-001',
    taskCode: 'MT-20240524-001',
    name: '安定场站D区组件更换',
    type: 'component_replace',
    priority: 'low',
    arrayId: 'ARR-004',
    arrayName: '安定场站D区',
    assignee: '待分配',
    estimatedHours: 12,
    notes: '部分组件衰减严重，计划更换',
    status: 'pending',
    lastUpdateTime: now,
    createTime: '2024-05-24T10:00:00Z'
  }
];

export const seedConclusions: ProcessingConclusion[] = [
  {
    id: 'CON-20240520-001',
    conclusionCode: 'CON-20240520-001',
    batchId: 'BATCH-20240520',
    eventId: 'DEV-20240520-001',
    eventCode: 'DEV-20240520-001',
    taskId: 'MT-20240520-001',
    taskCode: 'MT-20240520-001',
    conclusionType: 'inverter_failure',
    recoveryAmount: 2650,
    recoveryRate: 94.6,
    evaluation: 'excellent',
    analyst: '张分析',
    auditStatus: 'approved',
    lastUpdateTime: now,
    createTime: '2024-05-20T19:00:00Z'
  },
  {
    id: 'CON-20240523-001',
    conclusionCode: 'CON-20240523-001',
    batchId: 'BATCH-20240523',
    eventId: 'DEV-20240523-001',
    eventCode: 'DEV-20240523-001',
    conclusionType: 'curtailment',
    recoveryAmount: 525,
    recoveryRate: 15,
    evaluation: 'fair',
    analyst: '李分析',
    auditStatus: 'approved',
    lastUpdateTime: now,
    createTime: '2024-05-23T20:00:00Z'
  }
];

export const seedAuditLogs: AuditLog[] = [
  {
    id: 'LOG-001',
    action: '创建',
    entityType: 'DeviationEvent',
    entityId: 'DEV-20240520-001',
    entityName: '大兴场站#1逆变器离线事件',
    operator: '系统',
    details: '自动检测到逆变器离线，创建偏差事件',
    timestamp: '2024-05-20T14:45:00Z'
  },
  {
    id: 'LOG-002',
    action: '状态变更',
    entityType: 'DeviationEvent',
    entityId: 'DEV-20240520-001',
    entityName: '大兴场站#1逆变器离线事件',
    operator: '王技师',
    details: '状态从 pending 变更为 processing',
    timestamp: '2024-05-20T14:50:00Z'
  },
  {
    id: 'LOG-003',
    action: '创建',
    entityType: 'MaintenanceTask',
    entityId: 'MT-20240520-001',
    entityName: '大兴场站#1逆变器离线抢修',
    operator: '王技师',
    details: '创建运维任务并分配',
    timestamp: '2024-05-20T14:50:00Z'
  },
  {
    id: 'LOG-004',
    action: '完成',
    entityType: 'MaintenanceTask',
    entityId: 'MT-20240520-001',
    entityName: '大兴场站#1逆变器离线抢修',
    operator: '王技师',
    details: '运维任务完成，实际工时3.5小时',
    timestamp: '2024-05-20T18:30:00Z'
  },
  {
    id: 'LOG-005',
    action: '状态变更',
    entityType: 'DeviationEvent',
    entityId: 'DEV-20240520-001',
    entityName: '大兴场站#1逆变器离线事件',
    operator: '张分析',
    details: '状态从 processing 变更为 closed，录入处理结论',
    timestamp: '2024-05-20T19:00:00Z'
  },
  {
    id: 'LOG-006',
    action: '审批',
    entityType: 'ProcessingConclusion',
    entityId: 'CON-20240520-001',
    entityName: '逆变器故障处理结论',
    operator: '赵主管',
    details: '审批通过，恢复贡献量2650kWh',
    timestamp: '2024-05-20T20:00:00Z'
  }
];

export const allSeedData = {
  arrays: seedArrays,
  inverters: seedInverters,
  powerCurves: seedPowerCurves,
  weatherNotes: seedWeatherNotes,
  deviationEvents: seedDeviationEvents,
  maintenanceTasks: seedMaintenanceTasks,
  conclusions: seedConclusions,
  auditLogs: seedAuditLogs
};

export function resetSeedData() {
  localStorage.setItem('rcs_arrays', JSON.stringify(seedArrays));
  localStorage.setItem('rcs_inverters', JSON.stringify(seedInverters));
  localStorage.setItem('rcs_powerCurves', JSON.stringify(seedPowerCurves));
  localStorage.setItem('rcs_weatherNotes', JSON.stringify(seedWeatherNotes));
  localStorage.setItem('rcs_deviationEvents', JSON.stringify(seedDeviationEvents));
  localStorage.setItem('rcs_maintenanceTasks', JSON.stringify(seedMaintenanceTasks));
  localStorage.setItem('rcs_conclusions', JSON.stringify(seedConclusions));
  localStorage.setItem('rcs_auditLogs', JSON.stringify(seedAuditLogs));
}
