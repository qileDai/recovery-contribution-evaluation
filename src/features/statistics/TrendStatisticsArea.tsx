import { Component, For, Show, createSignal, onMount } from 'solid-js';
import { usePowerCurves, useDeviationEvents, useMaintenanceTasks, useConclusions } from '../../stores';
import { StatCard } from '../../components';
import { getRecoveryTrend, compareRecoveryPerformance } from '../../utils/recovery';
import { groupDeviationByArray } from '../../utils/deviation';

export const TrendStatisticsArea: Component = () => {
  const curveStore = usePowerCurves();
  const eventStore = useDeviationEvents();
  const taskStore = useMaintenanceTasks();
  const conclusionStore = useConclusions();

  const [selectedDays, setSelectedDays] = createSignal(7);

  onMount(() => {
    curveStore.refresh();
    eventStore.refresh();
    taskStore.refresh();
    conclusionStore.refresh();
  });

  const deviationTrend = () => {
    const curves = curveStore.curves();
    const days = selectedDays();
    const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const filtered = curves.filter(c => c.date >= cutoff);

    const byDate: Record<string, number[]> = {};
    filtered.forEach(c => {
      if (!byDate[c.date]) byDate[c.date] = [];
      byDate[c.date].push(c.deviationRate);
    });

    return Object.entries(byDate)
      .map(([date, rates]) => ({
        date,
        avgRate: Math.round(rates.reduce((a, b) => a + b, 0) / rates.length * 100) / 100
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  };

  const recoveryTrend = () => getRecoveryTrend(conclusionStore.conclusions(), selectedDays());

  const maxDeviationRate = () => {
    const trend = deviationTrend();
    if (trend.length === 0) return 100;
    const max = Math.max(...trend.map(t => Math.abs(t.avgRate)));
    return max || 100;
  };

  const maxRecovery = () => {
    const trend = recoveryTrend();
    if (trend.length === 0) return 100;
    const max = Math.max(...trend.map(t => t.recovery));
    return max || 100;
  };

  const recoveryPerformance = () => compareRecoveryPerformance(conclusionStore.conclusions());

  return (
    <div>
      <div class="page-header">
        <h1 class="page-title">趋势统计区</h1>
        <p class="page-description">沉淀发电偏差相关数据和记录</p>
      </div>

      <div class="stats-grid">
        <StatCard label="今日偏差率" value={`${curveStore.stats().todayAvgDeviation}%`}
          color={curveStore.stats().todayAvgDeviation < -10 ? 'var(--color-critical)' : 'inherit'} />
        <StatCard label="偏差事件总数" value={eventStore.stats().total} />
        <StatCard label="运维任务总数" value={taskStore.stats().total} />
        <StatCard label="平均恢复率" value={`${conclusionStore.stats().avgRecoveryRate}%`} />
        <StatCard label="总恢复贡献" value={`${conclusionStore.stats().totalRecovery} kWh`} />
        <StatCard label="优良率"
          value={`${Math.round((conclusionStore.stats().excellentCount + conclusionStore.stats().goodCount) / Math.max(conclusionStore.stats().total, 1) * 100)}%`} />
      </div>

      <div class="card">
        <div class="flex-row" style="justify-content: space-between; margin-bottom: 16px;">
          <h3 class="card-title" style="margin: 0; padding: 0; border: none;">发电偏差趋势</h3>
          <select
            class="form-select"
            style="width: auto;"
            value={selectedDays()}
            onChange={(e) => setSelectedDays(Number(e.currentTarget.value))}
          >
            <option value="7">近7天</option>
            <option value="14">近14天</option>
            <option value="30">近30天</option>
          </select>
        </div>

        <div class="trend-chart" style="height: 200px; align-items: flex-end; padding: 16px 0;">
          <For each={deviationTrend()}>
            {(item) => {
              const height = (Math.abs(item.avgRate) / maxDeviationRate()) * 180;
              const color = item.avgRate < -10 ? 'var(--color-critical)' : item.avgRate < 0 ? 'var(--color-warning)' : 'var(--color-success)';
              return (
                <div style="flex: 1; display: flex; flex-direction: column; align-items: center; gap: 8px;">
                  <div style={`height: ${height}px; width: 100%; background: ${color}; border-radius: 4px 4px 0 0;`}></div>
                  <span style="font-size: 11px; color: var(--text-secondary);">{item.date.slice(5)}</span>
                  <span style="font-size: 11px;">{item.avgRate}%</span>
                </div>
              );
            }}
          </For>
        </div>

        <Show when={deviationTrend().length === 0}>
          <div class="empty-state">
            <p>暂无偏差趋势数据</p>
          </div>
        </Show>
      </div>

      <div class="card">
        <h3 class="card-title">恢复贡献趋势</h3>

        <div class="trend-chart" style="height: 200px; align-items: flex-end; padding: 16px 0;">
          <For each={recoveryTrend()}>
            {(item) => {
              const height = (item.recovery / maxRecovery()) * 180;
              return (
                <div style="flex: 1; display: flex; flex-direction: column; align-items: center; gap: 8px;">
                  <div style={`height: ${height}px; width: 100%; background: var(--color-primary); border-radius: 4px 4px 0 0;`}></div>
                  <span style="font-size: 11px; color: var(--text-secondary);">{item.date.slice(5)}</span>
                  <span style="font-size: 11px;">{item.recovery}</span>
                </div>
              );
            }}
          </For>
        </div>

        <Show when={recoveryTrend().length === 0}>
          <div class="empty-state">
            <p>暂无恢复贡献数据</p>
          </div>
        </Show>
      </div>

      <div class="card">
        <h3 class="card-title">恢复性能对比</h3>

        <Show when={recoveryPerformance().best}>
          <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px;">
            <div style="padding: 16px; background: var(--color-low-bg); border-radius: 6px;">
              <p style="color: var(--text-secondary); font-size: 13px;">最佳恢复</p>
              <p style="font-weight: 600;">{recoveryPerformance().best!.conclusionCode}</p>
              <p style="color: var(--color-success);">恢复率: {recoveryPerformance().best!.recoveryRate}%</p>
              <p style="font-size: 13px; color: var(--text-secondary);">贡献量: {recoveryPerformance().best!.recoveryAmount} kWh</p>
            </div>
            <div style="padding: 16px; background: var(--color-high-bg); border-radius: 6px;">
              <p style="color: var(--text-secondary); font-size: 13px;">平均恢复率</p>
              <p style="font-weight: 600; font-size: 24px;">{recoveryPerformance().avgRate}%</p>
            </div>
            <div style="padding: 16px; background: var(--color-critical-bg); border-radius: 6px;">
              <p style="color: var(--text-secondary); font-size: 13px;">待提升</p>
              <Show when={recoveryPerformance().worst && recoveryPerformance().worst!.id !== recoveryPerformance().best!.id}>
                <p style="font-weight: 600;">{recoveryPerformance().worst!.conclusionCode}</p>
                <p style="color: var(--color-critical);">恢复率: {recoveryPerformance().worst!.recoveryRate}%</p>
              </Show>
            </div>
          </div>
        </Show>
      </div>

      <div class="card">
        <h3 class="card-title">按方阵分组的偏差统计</h3>
        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>方阵ID</th>
                <th>曲线数</th>
                <th>预期总量(kWh)</th>
                <th>实际总量(kWh)</th>
                <th>平均偏差率</th>
              </tr>
            </thead>
            <tbody>
              <For each={Object.entries(groupDeviationByArray(curveStore.curves()))}>
                {([arrayId, stats]) => (
                  <tr>
                    <td>{arrayId}</td>
                    <td>{stats.curveCount}</td>
                    <td>{stats.totalExpected}</td>
                    <td>{stats.totalActual}</td>
                    <td style={`color: ${stats.avgDeviationRate < -10 ? 'var(--color-critical)' : 'inherit'}`}>
                      {stats.avgDeviationRate}%
                    </td>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TrendStatisticsArea;
