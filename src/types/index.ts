export interface Inverter {
  id: string;
  code: string;
  name: string;
  status: 'online' | 'offline' | 'maintenance' | 'fault';
  arrayId: string;
  power: number;
  todayGeneration: number;
  lastUpdateTime: string;
  createTime: string;
}

export interface HourlyData {
  hour: number;
  expected: number;
  actual: number;
}

export interface PowerCurve {
  id: string;
  date: string;
  arrayId: string;
  arrayName: string;
  expectedOutput: number;
  actualOutput: number;
  deviationRate: number;
  peakHour: number;
  curveData: HourlyData[];
  status: 'normal' | 'warning' | 'deviation' | 'closed';
  lastUpdateTime: string;
  createTime: string;
}

export type WeatherType = 'sunny' | 'cloudy' | 'rainy' | 'snowy' | 'curtailed';

export interface WeatherNote {
  id: string;
  date: string;
  weatherType: WeatherType;
  temperature: number;
  irradiance: number;
  responsible: string;
  notes: string;
  attributionWeight: number;
  status: 'active' | 'archived' | 'pending';
  lastUpdateTime: string;
  createTime: string;
}

export type DeviationType = 'power_drop' | 'offline' | 'efficiency_low' | 'curtailed';
export type Severity = 'critical' | 'high' | 'medium' | 'low';
export type AttributionType = 'device' | 'weather' | 'curtailed' | 'unknown';
export type EventStatus = 'pending' | 'processing' | 'resolved' | 'closed';

export interface DeviationEvent {
  id: string;
  eventCode: string;
  timeWindow: {
    start: string;
    end: string;
  };
  arrayId: string;
  arrayName: string;
  inverterId: string;
  inverterName: string;
  deviationType: DeviationType;
  severity: Severity;
  expectedLoss: number;
  actualLoss: number;
  attribution: AttributionType;
  status: EventStatus;
  lastUpdateTime: string;
  createTime: string;
}

export type TaskType = 'inverter_fix' | 'array_clean' | 'component_replace' | 'inspection';
export type TaskStatus = 'pending' | 'assigned' | 'in_progress' | 'completed' | 'cancelled';
export type Priority = 'critical' | 'high' | 'medium' | 'low';

export interface MaintenanceTask {
  id: string;
  taskCode: string;
  name: string;
  type: TaskType;
  priority: Priority;
  arrayId: string;
  arrayName: string;
  inverterId?: string;
  inverterName?: string;
  assignee: string;
  estimatedHours: number;
  actualHours?: number;
  startTime?: string;
  endTime?: string;
  notes: string;
  status: TaskStatus;
  responseTime?: number;
  lastUpdateTime: string;
  createTime: string;
}

export type RiskLevel = 'critical' | 'high' | 'medium' | 'low';

export interface ComponentArray {
  id: string;
  code: string;
  name: string;
  location: string;
  capacity: number;
  riskLevel: RiskLevel;
  inverterCount: number;
  currentEfficiency: number;
  healthScore: number;
  lastMaintenanceDate?: string;
  lastUpdateTime: string;
  createTime: string;
}

export type ConclusionType = 'inverter_failure' | 'weather_impact' | 'curtailment' | 'efficiency_loss';
export type Evaluation = 'excellent' | 'good' | 'fair' | 'poor';
export type AuditStatus = 'pending' | 'approved' | 'rejected';

export interface ProcessingConclusion {
  id: string;
  conclusionCode: string;
  batchId: string;
  eventId: string;
  eventCode: string;
  taskId?: string;
  taskCode?: string;
  conclusionType: ConclusionType;
  recoveryAmount: number;
  recoveryRate: number;
  evaluation: Evaluation;
  analyst: string;
  auditStatus: AuditStatus;
  lastUpdateTime: string;
  createTime: string;
}

export interface AuditLog {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  entityName: string;
  operator: string;
  details: string;
  timestamp: string;
}

export interface Alert {
  level: 'critical' | 'warning' | 'info';
  message: string;
  hitReason: string;
  entityId?: string;
  entityType?: string;
}

export interface ExportConfig {
  type: 'csv' | 'json' | 'excel';
  dateRange?: {
    start: string;
    end: string;
  };
  entityTypes: string[];
  filters?: Record<string, any>;
}
