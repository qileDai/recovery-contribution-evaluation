import { createSignal, createEffect, onMount } from 'solid-js';
import type { Inverter, PowerCurve, WeatherNote, DeviationEvent, MaintenanceTask, ComponentArray, ProcessingConclusion, AuditLog } from '../types';
import { resetSeedData } from '../data/seed';
import * as services from '../services';

const [isInitialized, setIsInitialized] = createSignal(false);

export function initializeStores() {
  if (isInitialized()) return;

  if (!services.storage.has('inverters')) {
    resetSeedData();
  }
  setIsInitialized(true);
}

export function useInverters() {
  const [inverters, setInverters] = createSignal<Inverter[]>(services.inverterService.getAll());

  const refresh = () => setInverters(services.inverterService.getAll());

  createEffect(() => {
    if (isInitialized()) refresh();
  });

  return {
    inverters,
    refresh,
    stats: () => services.inverterService.getStats(),
    create: (data: Omit<Inverter, 'id' | 'createTime' | 'lastUpdateTime'>) => {
      const result = services.inverterService.create(data);
      services.auditLogService.logAction('创建', 'Inverter', result.id, result.name, '系统', '新增逆变器');
      refresh();
      return result;
    },
    update: (id: string, data: Partial<Inverter>) => {
      const result = services.inverterService.update(id, data);
      if (result) {
        services.auditLogService.logAction('更新', 'Inverter', id, result.name, '系统', '更新逆变器信息');
      }
      refresh();
      return result;
    },
    updateStatus: (id: string, status: Inverter['status']) => {
      const result = services.inverterService.updateStatus(id, status);
      if (result) {
        services.auditLogService.logAction('状态变更', 'Inverter', id, result.name, '系统', `状态变更为${status}`);
      }
      refresh();
      return result;
    },
    delete: (id: string) => {
      const inv = services.inverterService.getById(id);
      const result = services.inverterService.delete(id);
      if (result && inv) {
        services.auditLogService.logAction('删除', 'Inverter', id, inv.name, '系统', '删除逆变器');
      }
      refresh();
      return result;
    },
    batchUpdateStatus: (ids: string[], status: Inverter['status']) => {
      services.inverterService.batchUpdateStatus(ids, status);
      refresh();
    }
  };
}

export function usePowerCurves() {
  const [curves, setCurves] = createSignal<PowerCurve[]>(services.powerCurveService.getAll());

  const refresh = () => setCurves(services.powerCurveService.getAll());

  createEffect(() => {
    if (isInitialized()) refresh();
  });

  return {
    curves,
    refresh,
    stats: () => services.powerCurveService.getStats(),
    create: (data: Omit<PowerCurve, 'id' | 'createTime' | 'lastUpdateTime'>) => {
      const result = services.powerCurveService.create(data);
      services.auditLogService.logAction('创建', 'PowerCurve', result.id, result.arrayName, '系统', '新增发电日曲线');
      refresh();
      return result;
    },
    update: (id: string, data: Partial<PowerCurve>) => {
      const result = services.powerCurveService.update(id, data);
      if (result) {
        services.auditLogService.logAction('更新', 'PowerCurve', id, result.arrayName, '系统', '更新发电日曲线');
      }
      refresh();
      return result;
    },
    delete: (id: string) => {
      const curve = services.powerCurveService.getById(id);
      const result = services.powerCurveService.delete(id);
      if (result && curve) {
        services.auditLogService.logAction('删除', 'PowerCurve', id, curve.arrayName, '系统', '删除发电日曲线');
      }
      refresh();
      return result;
    }
  };
}

export function useWeatherNotes() {
  const [notes, setNotes] = createSignal<WeatherNote[]>(services.weatherService.getAll());

  const refresh = () => setNotes(services.weatherService.getAll());

  createEffect(() => {
    if (isInitialized()) refresh();
  });

  return {
    notes,
    refresh,
    stats: () => services.weatherService.getStats(),
    create: (data: Omit<WeatherNote, 'id' | 'createTime' | 'lastUpdateTime' | 'attributionWeight'>) => {
      const result = services.weatherService.create(data);
      services.auditLogService.logAction('创建', 'WeatherNote', result.id, result.date, '系统', '新增天气备注');
      refresh();
      return result;
    },
    update: (id: string, data: Partial<WeatherNote>) => {
      const result = services.weatherService.update(id, data);
      if (result) {
        services.auditLogService.logAction('更新', 'WeatherNote', id, result.date, '系统', '更新天气备注');
      }
      refresh();
      return result;
    },
    delete: (id: string) => {
      const note = services.weatherService.getById(id);
      const result = services.weatherService.delete(id);
      if (result && note) {
        services.auditLogService.logAction('删除', 'WeatherNote', id, note.date, '系统', '删除天气备注');
      }
      refresh();
      return result;
    },
    batchAdjustWeight: (ids: string[], weatherType: WeatherNote['weatherType']) => {
      services.weatherService.batchAdjustWeight(ids, weatherType);
      refresh();
    }
  };
}

export function useDeviationEvents() {
  const [events, setEvents] = createSignal<DeviationEvent[]>(services.deviationEventService.getAll());

  const refresh = () => setEvents(services.deviationEventService.getAll());

  createEffect(() => {
    if (isInitialized()) refresh();
  });

  return {
    events,
    refresh,
    stats: () => services.deviationEventService.getStats(),
    create: (data: Omit<DeviationEvent, 'id' | 'eventCode' | 'createTime' | 'lastUpdateTime'>) => {
      const result = services.deviationEventService.create(data);
      services.auditLogService.logAction('创建', 'DeviationEvent', result.id, result.eventCode, '系统', `创建偏差事件`);
      refresh();
      return result;
    },
    update: (id: string, data: Partial<DeviationEvent>) => {
      const result = services.deviationEventService.update(id, data);
      if (result) {
        services.auditLogService.logAction('更新', 'DeviationEvent', id, result.eventCode, '系统', '更新偏差事件');
      }
      refresh();
      return result;
    },
    updateStatus: (id: string, status: DeviationEvent['status']) => {
      const result = services.deviationEventService.updateStatus(id, status);
      if (result) {
        services.auditLogService.logAction('状态变更', 'DeviationEvent', id, result.eventCode, '系统', `状态变更为${status}`);
      }
      refresh();
      return result;
    },
    delete: (id: string) => {
      const event = services.deviationEventService.getById(id);
      const result = services.deviationEventService.delete(id);
      if (result && event) {
        services.auditLogService.logAction('删除', 'DeviationEvent', id, event.eventCode, '系统', '删除偏差事件');
      }
      refresh();
      return result;
    },
    batchUpdateStatus: (ids: string[], status: DeviationEvent['status']) => {
      services.deviationEventService.batchUpdateStatus(ids, status);
      refresh();
    },
    getSortedByPriority: () => services.deviationEventService.getSortedByPriority()
  };
}

export function useMaintenanceTasks() {
  const [tasks, setTasks] = createSignal<MaintenanceTask[]>(services.maintenanceTaskService.getAll());

  const refresh = () => setTasks(services.maintenanceTaskService.getAll());

  createEffect(() => {
    if (isInitialized()) refresh();
  });

  return {
    tasks,
    refresh,
    stats: () => services.maintenanceTaskService.getStats(),
    create: (data: Omit<MaintenanceTask, 'id' | 'taskCode' | 'createTime' | 'lastUpdateTime'>) => {
      const result = services.maintenanceTaskService.create(data);
      services.auditLogService.logAction('创建', 'MaintenanceTask', result.id, result.taskCode, '系统', `创建运维任务`);
      refresh();
      return result;
    },
    update: (id: string, data: Partial<MaintenanceTask>) => {
      const result = services.maintenanceTaskService.update(id, data);
      if (result) {
        services.auditLogService.logAction('更新', 'MaintenanceTask', id, result.taskCode, '系统', '更新运维任务');
      }
      refresh();
      return result;
    },
    updateStatus: (id: string, status: MaintenanceTask['status']) => {
      const result = services.maintenanceTaskService.updateStatus(id, status);
      if (result) {
        services.auditLogService.logAction('状态变更', 'MaintenanceTask', id, result.taskCode, '系统', `状态变更为${status}`);
      }
      refresh();
      return result;
    },
    delete: (id: string) => {
      const task = services.maintenanceTaskService.getById(id);
      const result = services.maintenanceTaskService.delete(id);
      if (result && task) {
        services.auditLogService.logAction('删除', 'MaintenanceTask', id, task.taskCode, '系统', '删除运维任务');
      }
      refresh();
      return result;
    },
    batchUpdateStatus: (ids: string[], status: MaintenanceTask['status']) => {
      services.maintenanceTaskService.batchUpdateStatus(ids, status);
      refresh();
    },
    calculateResponseScore: (task: MaintenanceTask) => services.maintenanceTaskService.calculateResponseScore(task)
  };
}

export function useComponentArrays() {
  const [arrays, setArrays] = createSignal<ComponentArray[]>(services.componentArrayService.getAll());

  const refresh = () => setArrays(services.componentArrayService.getAll());

  createEffect(() => {
    if (isInitialized()) refresh();
  });

  return {
    arrays,
    refresh,
    stats: () => services.componentArrayService.getStats(),
    create: (data: Omit<ComponentArray, 'id' | 'code' | 'createTime' | 'lastUpdateTime'>) => {
      const result = services.componentArrayService.create(data);
      services.auditLogService.logAction('创建', 'ComponentArray', result.id, result.name, '系统', '新增组件方阵');
      refresh();
      return result;
    },
    update: (id: string, data: Partial<ComponentArray>) => {
      const result = services.componentArrayService.update(id, data);
      if (result) {
        services.auditLogService.logAction('更新', 'ComponentArray', id, result.name, '系统', '更新组件方阵');
      }
      refresh();
      return result;
    },
    delete: (id: string) => {
      const array = services.componentArrayService.getById(id);
      const result = services.componentArrayService.delete(id);
      if (result && array) {
        services.auditLogService.logAction('删除', 'ComponentArray', id, array.name, '系统', '删除组件方阵');
      }
      refresh();
      return result;
    },
    calculateHealthScore: (array: ComponentArray) => services.componentArrayService.calculateHealthScore(array)
  };
}

export function useConclusions() {
  const [conclusions, setConclusions] = createSignal<ProcessingConclusion[]>(services.conclusionService.getAll());

  const refresh = () => setConclusions(services.conclusionService.getAll());

  createEffect(() => {
    if (isInitialized()) refresh();
  });

  return {
    conclusions,
    refresh,
    stats: () => services.conclusionService.getStats(),
    create: (data: Omit<ProcessingConclusion, 'id' | 'conclusionCode' | 'createTime' | 'lastUpdateTime'>) => {
      const result = services.conclusionService.create(data);
      services.auditLogService.logAction('创建', 'ProcessingConclusion', result.id, result.conclusionCode, '系统', '新增处理结论');
      refresh();
      return result;
    },
    update: (id: string, data: Partial<ProcessingConclusion>) => {
      const result = services.conclusionService.update(id, data);
      if (result) {
        services.auditLogService.logAction('更新', 'ProcessingConclusion', id, result.conclusionCode, '系统', '更新处理结论');
      }
      refresh();
      return result;
    },
    updateAuditStatus: (id: string, status: ProcessingConclusion['auditStatus']) => {
      const result = services.conclusionService.updateAuditStatus(id, status);
      if (result) {
        services.auditLogService.logAction('审批', 'ProcessingConclusion', id, result.conclusionCode, '系统', `审批状态变更为${status}`);
      }
      refresh();
      return result;
    },
    delete: (id: string) => {
      const conclusion = services.conclusionService.getById(id);
      const result = services.conclusionService.delete(id);
      if (result && conclusion) {
        services.auditLogService.logAction('删除', 'ProcessingConclusion', id, conclusion.conclusionCode, '系统', '删除处理结论');
      }
      refresh();
      return result;
    }
  };
}

export function useAuditLogs() {
  const [logs, setLogs] = createSignal<AuditLog[]>(services.auditLogService.getAll());

  const refresh = () => setLogs(services.auditLogService.getAll());

  createEffect(() => {
    if (isInitialized()) refresh();
  });

  return {
    logs,
    refresh,
    stats: () => services.auditLogService.getStats(),
    exportLogs: (format: 'json' | 'csv') => services.auditLogService.exportLogs(format)
  };
}

export function useSeedReset() {
  const reset = () => {
    services.storage.clear();
    resetSeedData();
    window.location.reload();
  };

  return { reset };
}
