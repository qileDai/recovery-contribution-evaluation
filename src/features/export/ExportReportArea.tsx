import { Component, For, Show, createSignal, onMount } from 'solid-js';
import { useInverters, usePowerCurves, useWeatherNotes, useDeviationEvents, useMaintenanceTasks, useConclusions } from '../../stores';
import { Badge, StatCard, Modal, FormSelect, FormInput, EmptyState } from '../../components';
import type { Inverter, PowerCurve, WeatherNote, DeviationEvent, MaintenanceTask, ProcessingConclusion, ExportConfig } from '../../types';

export const ExportReportArea: Component = () => {
  const inverterStore = useInverters();
  const curveStore = usePowerCurves();
  const weatherStore = useWeatherNotes();
  const eventStore = useDeviationEvents();
  const taskStore = useMaintenanceTasks();
  const conclusionStore = useConclusions();

  const [exportType, setExportType] = createSignal<'inverter' | 'curve' | 'weather' | 'event' | 'task' | 'conclusion' | 'all'>('inverter');
  const [dateRange, setDateRange] = createSignal<{ start: string; end: string }>({
    start: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });
  const [format, setFormat] = createSignal<'json' | 'csv'>('csv');
  const [showExportModal, setShowExportModal] = createSignal(false);
  const [exportHistory, setExportHistory] = createSignal<{ time: string; type: string; count: number }[]>([]);

  onMount(() => {
    inverterStore.refresh();
    curveStore.refresh();
    weatherStore.refresh();
    eventStore.refresh();
    taskStore.refresh();
    conclusionStore.refresh();
  });

  const getExportStats = () => {
    const offlineInverters = inverterStore.inverters().filter(inv => inv.status === 'offline');
    const faultInverters = inverterStore.inverters().filter(inv => inv.status === 'fault');
    const deviationCurves = curveStore.curves().filter(c => c.status === 'deviation' || c.status === 'warning');
    const activeWeather = weatherStore.notes().filter(w => w.status === 'active');
    const pendingEvents = eventStore.events().filter(e => e.status === 'pending' || e.status === 'processing');
    const pendingTasks = taskStore.tasks().filter(t => t.status === 'pending' || t.status === 'assigned');

    return {
      offlineInverters: offlineInverters.length,
      faultInverters: faultInverters.length,
      deviationCurves: deviationCurves.length,
      activeWeather: activeWeather.length,
      pendingEvents: pendingEvents.length,
      pendingTasks: pendingTasks.length
    };
  };

  const generateInverterReport = () => {
    const inverters = inverterStore.inverters();
    const offlineInverters = inverters.filter(inv => inv.status === 'offline');
    const faultInverters = inverters.filter(inv => inv.status === 'fault');

    const report = {
      reportType: '逆变器离线报表',
      generatedAt: new Date().toISOString(),
      dateRange: dateRange(),
      summary: {
        totalInverters: inverters.length,
        offlineCount: offlineInverters.length,
        faultCount: faultInverters.length,
        onlineCount: inverters.filter(inv => inv.status === 'online').length,
        maintenanceCount: inverters.filter(inv => inv.status === 'maintenance').length
      },
      offlineInverters: offlineInverters.map(inv => ({
        id: inv.id,
        code: inv.code,
        name: inv.name,
        status: inv.status,
        arrayId: inv.arrayId,
        power: inv.power,
        todayGeneration: inv.todayGeneration,
        lastUpdateTime: inv.lastUpdateTime
      })),
      faultInverters: faultInverters.map(inv => ({
        id: inv.id,
        code: inv.code,
        name: inv.name,
        status: inv.status,
        arrayId: inv.arrayId,
        power: inv.power,
        todayGeneration: inv.todayGeneration,
        lastUpdateTime: inv.lastUpdateTime
      }))
    };

    return report;
  };

  const generateCurveReport = () => {
    const curves = curveStore.curves();

    const report = {
      reportType: '发电日曲线报表',
      generatedAt: new Date().toISOString(),
      dateRange: dateRange(),
      summary: {
        totalCurves: curves.length,
        normalCount: curves.filter(c => c.status === 'normal').length,
        deviationCount: curves.filter(c => c.status === 'deviation').length,
        warningCount: curves.filter(c => c.status === 'warning').length,
        avgDeviationRate: curves.reduce((sum, c) => sum + c.deviationRate, 0) / curves.length
      },
      curves: curves.map(curve => ({
        id: curve.id,
        date: curve.date,
        arrayId: curve.arrayId,
        arrayName: curve.arrayName,
        expectedOutput: curve.expectedOutput,
        actualOutput: curve.actualOutput,
        deviationRate: curve.deviationRate,
        status: curve.status
      }))
    };

    return report;
  };

  const generateEventReport = () => {
    const events = eventStore.events();

    const report = {
      reportType: '偏差事件报表',
      generatedAt: new Date().toISOString(),
      dateRange: dateRange(),
      summary: {
        totalEvents: events.length,
        pendingCount: events.filter(e => e.status === 'pending').length,
        processingCount: events.filter(e => e.status === 'processing').length,
        resolvedCount: events.filter(e => e.status === 'resolved').length,
        closedCount: events.filter(e => e.status === 'closed').length,
        criticalCount: events.filter(e => e.severity === 'critical').length
      },
      events: events.map(event => ({
        id: event.id,
        eventCode: event.eventCode,
        timeWindow: event.timeWindow,
        arrayName: event.arrayName,
        inverterName: event.inverterName,
        deviationType: event.deviationType,
        severity: event.severity,
        expectedLoss: event.expectedLoss,
        actualLoss: event.actualLoss,
        attribution: event.attribution,
        status: event.status
      }))
    };

    return report;
  };

  const generateTaskReport = () => {
    const tasks = taskStore.tasks();

    const report = {
      reportType: '运维任务报表',
      generatedAt: new Date().toISOString(),
      dateRange: dateRange(),
      summary: {
        totalTasks: tasks.length,
        pendingCount: tasks.filter(t => t.status === 'pending').length,
        assignedCount: tasks.filter(t => t.status === 'assigned').length,
        inProgressCount: tasks.filter(t => t.status === 'in_progress').length,
        completedCount: tasks.filter(t => t.status === 'completed').length,
        avgResponseTime: tasks.filter(t => t.responseTime).reduce((sum, t) => sum + (t.responseTime || 0), 0) / tasks.filter(t => t.responseTime).length
      },
      tasks: tasks.map(task => ({
        id: task.id,
        taskCode: task.taskCode,
        name: task.name,
        type: task.type,
        priority: task.priority,
        arrayName: task.arrayName,
        inverterName: task.inverterName,
        assignee: task.assignee,
        estimatedHours: task.estimatedHours,
        actualHours: task.actualHours,
        status: task.status,
        responseTime: task.responseTime
      }))
    };

    return report;
  };

  const generateWeatherReport = () => {
    const weatherNotes = weatherStore.notes();

    const report = {
      reportType: '天气备注报表',
      generatedAt: new Date().toISOString(),
      dateRange: dateRange(),
      summary: {
        totalNotes: weatherNotes.length,
        activeCount: weatherNotes.filter(w => w.status === 'active').length,
        archivedCount: weatherNotes.filter(w => w.status === 'archived').length,
        rainyCount: weatherNotes.filter(w => w.weatherType === 'rainy').length,
        curtailedCount: weatherNotes.filter(w => w.weatherType === 'curtailed').length
      },
      weatherNotes: weatherNotes.map(w => ({
        id: w.id,
        date: w.date,
        weatherType: w.weatherType,
        temperature: w.temperature,
        irradiance: w.irradiance,
        responsible: w.responsible,
        notes: w.notes,
        attributionWeight: w.attributionWeight,
        status: w.status
      }))
    };

    return report;
  };

  const generateConclusionReport = () => {
    const conclusions = conclusionStore.conclusions();

    const report = {
      reportType: '处理结论报表',
      generatedAt: new Date().toISOString(),
      dateRange: dateRange(),
      summary: {
        totalConclusions: conclusions.length,
        excellentCount: conclusions.filter(c => c.evaluation === 'excellent').length,
        goodCount: conclusions.filter(c => c.evaluation === 'good').length,
        fairCount: conclusions.filter(c => c.evaluation === 'fair').length,
        poorCount: conclusions.filter(c => c.evaluation === 'poor').length,
        totalRecoveryAmount: conclusions.reduce((sum, c) => sum + c.recoveryAmount, 0),
        avgRecoveryRate: conclusions.reduce((sum, c) => sum + c.recoveryRate, 0) / conclusions.length
      },
      conclusions: conclusions.map(c => ({
        id: c.id,
        conclusionCode: c.conclusionCode,
        batchId: c.batchId,
        eventCode: c.eventCode,
        taskCode: c.taskCode,
        conclusionType: c.conclusionType,
        recoveryAmount: c.recoveryAmount,
        recoveryRate: c.recoveryRate,
        evaluation: c.evaluation,
        analyst: c.analyst,
        auditStatus: c.auditStatus
      }))
    };

    return report;
  };

  const exportToJSON = (data: any) => {
    return JSON.stringify(data, null, 2);
  };

  const exportToCSV = (data: any, type: string): string => {
    if (type === 'inverter') {
      const headers = ['编号', '名称', '状态', '所属方阵', '功率', '今日发电量', '最后更新时间'];
      const rows = data.offlineInverters?.map((inv: any) => [
        inv.code, inv.name, inv.status, inv.arrayId, inv.power, inv.todayGeneration, inv.lastUpdateTime
      ]) || [];
      return [headers, ...rows].map(row => row.join(',')).join('\n');
    }
    if (type === 'curve') {
      const headers = ['日期', '方阵名称', '预期发电量', '实际发电量', '偏差率', '状态'];
      const rows = data.curves?.map((c: any) => [
        c.date, c.arrayName, c.expectedOutput, c.actualOutput, c.deviationRate, c.status
      ]) || [];
      return [headers, ...rows].map(row => row.join(',')).join('\n');
    }
    if (type === 'event') {
      const headers = ['事件编码', '方阵名称', '逆变器名称', '偏差类型', '严重程度', '状态', '归因'];
      const rows = data.events?.map((e: any) => [
        e.eventCode, e.arrayName, e.inverterName, e.deviationType, e.severity, e.status, e.attribution
      ]) || [];
      return [headers, ...rows].map(row => row.join(',')).join('\n');
    }
    if (type === 'task') {
      const headers = ['任务编码', '名称', '类型', '优先级', '负责人员', '状态', '响应时长'];
      const rows = data.tasks?.map((t: any) => [
        t.taskCode, t.name, t.type, t.priority, t.assignee, t.status, t.responseTime || 'N/A'
      ]) || [];
      return [headers, ...rows].map(row => row.join(',')).join('\n');
    }
    if (type === 'weather') {
      const headers = ['日期', '天气类型', '温度', '辐照度', '负责人', '归因权重', '状态'];
      const rows = data.weatherNotes?.map((w: any) => [
        w.date, w.weatherType, w.temperature, w.irradiance, w.responsible, w.attributionWeight, w.status
      ]) || [];
      return [headers, ...rows].map(row => row.join(',')).join('\n');
    }
    if (type === 'conclusion') {
      const headers = ['结论编码', '批次', '事件编码', '任务编码', '结论类型', '恢复贡献量', '恢复率', '评价'];
      const rows = data.conclusions?.map((c: any) => [
        c.conclusionCode, c.batchId, c.eventCode, c.taskCode, c.conclusionType, c.recoveryAmount, c.recoveryRate, c.evaluation
      ]) || [];
      return [headers, ...rows].map(row => row.join(',')).join('\n');
    }
    return JSON.stringify(data);
  };

  const handleExport = () => {
    let data: any;
    let reportType = exportType();

    switch (reportType) {
      case 'inverter':
        data = generateInverterReport();
        break;
      case 'curve':
        data = generateCurveReport();
        break;
      case 'event':
        data = generateEventReport();
        break;
      case 'task':
        data = generateTaskReport();
        break;
      case 'weather':
        data = generateWeatherReport();
        break;
      case 'conclusion':
        data = generateConclusionReport();
        break;
      case 'all':
        data = {
          inverterReport: generateInverterReport(),
          curveReport: generateCurveReport(),
          eventReport: generateEventReport(),
          taskReport: generateTaskReport(),
          weatherReport: generateWeatherReport(),
          conclusionReport: generateConclusionReport(),
          generatedAt: new Date().toISOString()
        };
        break;
    }

    const currentFormat = format();
    let content: string;
    let mimeType: string;
    let extension: string;

    if (currentFormat === 'json') {
      content = exportToJSON(data);
      mimeType = 'application/json';
      extension = 'json';
    } else {
      content = exportToCSV(data, reportType);
      mimeType = 'text/csv';
      extension = 'csv';
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report_${reportType}_${new Date().toISOString().split('T')[0]}.${extension}`;
    a.click();
    URL.revokeObjectURL(url);

    setExportHistory(prev => [
      { time: new Date().toLocaleString(), type: reportType, count: Array.isArray(data) ? data.length : (data.curves?.length || data.events?.length || data.tasks?.length || data.weatherNotes?.length || data.conclusions?.length || 0) },
      ...prev.slice(0, 9)
    ]);

    setShowExportModal(false);
  };

  const stats = () => getExportStats();

  return (
    <div>
      <div class="page-header">
        <h1 class="page-title">导出报表区</h1>
        <p class="page-description">导出逆变器离线相关数据和记录 - 沉淀运营数据</p>
      </div>

      <div class="stats-grid">
        <StatCard
          label="离线逆变器"
          value={stats().offlineInverters}
          color="var(--color-critical)"
        />
        <StatCard
          label="故障逆变器"
          value={stats().faultInverters}
          color="var(--color-warning)"
        />
        <StatCard
          label="偏差曲线"
          value={stats().deviationCurves}
          color="var(--color-info)"
        />
        <StatCard
          label="待处理事件"
          value={stats().pendingEvents}
          color="var(--color-critical)"
        />
      </div>

      <div class="export-section">
        <div class="export-options">
          <h3>选择导出类型</h3>
          <div class="export-type-grid">
            <button
              class={`export-type-card ${exportType() === 'inverter' ? 'active' : ''}`}
              onClick={() => setExportType('inverter')}
            >
              <span class="export-icon">📊</span>
              <span class="export-label">逆变器报表</span>
            </button>
            <button
              class={`export-type-card ${exportType() === 'curve' ? 'active' : ''}`}
              onClick={() => setExportType('curve')}
            >
              <span class="export-icon">📈</span>
              <span class="export-label">发电曲线报表</span>
            </button>
            <button
              class={`export-type-card ${exportType() === 'event' ? 'active' : ''}`}
              onClick={() => setExportType('event')}
            >
              <span class="export-icon">⚠️</span>
              <span class="export-label">偏差事件报表</span>
            </button>
            <button
              class={`export-type-card ${exportType() === 'task' ? 'active' : ''}`}
              onClick={() => setExportType('task')}
            >
              <span class="export-icon">🔧</span>
              <span class="export-label">运维任务报表</span>
            </button>
            <button
              class={`export-type-card ${exportType() === 'weather' ? 'active' : ''}`}
              onClick={() => setExportType('weather')}
            >
              <span class="export-icon">🌤️</span>
              <span class="export-label">天气备注报表</span>
            </button>
            <button
              class={`export-type-card ${exportType() === 'conclusion' ? 'active' : ''}`}
              onClick={() => setExportType('conclusion')}
            >
              <span class="export-icon">✅</span>
              <span class="export-label">处理结论报表</span>
            </button>
            <button
              class={`export-type-card ${exportType() === 'all' ? 'active' : ''}`}
              onClick={() => setExportType('all')}
            >
              <span class="export-icon">📦</span>
              <span class="export-label">全量报表</span>
            </button>
          </div>
        </div>

        <div class="export-config">
          <h3>导出配置</h3>
          <div class="form-row">
            <FormInput
              label="开始日期"
              type="date"
              value={dateRange().start}
              onInput={(v) => setDateRange(prev => ({ ...prev, start: v }))}
            />
            <FormInput
              label="结束日期"
              type="date"
              value={dateRange().end}
              onInput={(v) => setDateRange(prev => ({ ...prev, end: v }))}
            />
          </div>
          <div class="form-row">
            <FormSelect
              label="导出格式"
              value={format()}
              onChange={setFormat}
              options={[
                { value: 'csv', label: 'CSV 表格' },
                { value: 'json', label: 'JSON 数据' }
              ]}
            />
          </div>
          <button class="btn-primary" onClick={() => setShowExportModal(true)}>
            确认导出
          </button>
        </div>
      </div>

      <Show when={exportHistory().length > 0}>
        <div class="export-history">
          <h3>导出历史</h3>
          <div class="history-list">
            <For each={exportHistory()}>
              {(item) => (
                <div class="history-item">
                  <span class="history-time">{item.time}</span>
                  <Badge type={item.type === 'inverter' ? 'critical' : 'info'}>
                    {item.type}
                  </Badge>
                  <span class="history-count">{item.count} 条记录</span>
                </div>
              )}
            </For>
          </div>
        </div>
      </Show>

      <Show when={showExportModal()}>
        <Modal
          title="确认导出"
          onClose={() => setShowExportModal(false)}
        >
          <div class="export-confirm">
            <p>确认导出以下报表？</p>
            <div class="confirm-details">
              <p><strong>报表类型：</strong>{exportType()}</p>
              <p><strong>日期范围：</strong>{dateRange().start} 至 {dateRange().end}</p>
              <p><strong>导出格式：</strong>{format()}</p>
            </div>
            <div class="modal-actions">
              <button class="btn-secondary" onClick={() => setShowExportModal(false)}>
                取消
              </button>
              <button class="btn-primary" onClick={handleExport}>
                确认导出
              </button>
            </div>
          </div>
        </Modal>
      </Show>
    </div>
  );
};