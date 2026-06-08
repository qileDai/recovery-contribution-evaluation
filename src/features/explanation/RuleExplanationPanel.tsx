import { Component, For, Show, createSignal, onMount } from 'solid-js';
import { usePowerCurves, useWeatherNotes, useDeviationEvents } from '../../stores';
import { Badge, StatCard, Modal, FormInput, FormSelect, FormTextarea, EmptyState } from '../../components';
import { calculateDeviationRate, groupDeviationByArray } from '../../utils/deviation';
import { getWeatherLabel, getWeatherWeight, explainAttribution, isAdverseWeather } from '../../utils/attribution';
import type { PowerCurve, WeatherNote } from '../../types';

export const RuleExplanationPanel: Component = () => {
  const curveStore = usePowerCurves();
  const weatherStore = useWeatherNotes();
  const eventStore = useDeviationEvents();

  const [selectedCurve, setSelectedCurve] = createSignal<PowerCurve | null>(null);
  const [selectedWeather, setSelectedWeather] = createSignal<WeatherNote | null>(null);
  const [showCurveModal, setShowCurveModal] = createSignal(false);
  const [showWeatherModal, setShowWeatherModal] = createSignal(false);

  onMount(() => {
    curveStore.refresh();
    weatherStore.refresh();
    eventStore.refresh();
  });

  const deviationByArray = () => groupDeviationByArray(curveStore.curves());

  const todayWeather = () => {
    const today = new Date().toISOString().split('T')[0];
    return weatherStore.notes().find(n => n.date === today);
  };

  const attributionExplanation = (curve: PowerCurve) => {
    const weather = todayWeather();
    const event = eventStore.events().find(e => e.arrayId === curve.arrayId);
    if (!event) return null;

    return explainAttribution(event, weather || undefined);
  };

  const handleCurveClick = (curve: PowerCurve) => {
    setSelectedCurve(curve);
    setShowCurveModal(true);
  };

  const handleWeatherClick = (weather: WeatherNote) => {
    setSelectedWeather(weather);
    setShowWeatherModal(true);
  };

  return (
    <div>
      <div class="page-header">
        <h1 class="page-title">规则解释面板</h1>
        <p class="page-description">归因设备或天气 - 处理发电日曲线</p>
      </div>

      <div class="stats-grid">
        <StatCard
          label="今日曲线数"
          value={curveStore.stats().todayTotal}
        />
        <StatCard
          label="平均偏差率"
          value={`${curveStore.stats().todayAvgDeviation}%`}
          color={curveStore.stats().todayAvgDeviation < -10 ? 'var(--color-critical)' : 'inherit'}
        />
        <StatCard
          label="偏差超标数"
          value={curveStore.stats().deviationCount}
          color={curveStore.stats().deviationCount > 0 ? 'var(--color-warning)' : 'inherit'}
        />
        <StatCard
          label="当前天气"
          value={todayWeather() ? getWeatherLabel(todayWeather()!.weatherType) : '未知'}
        />
        <StatCard
          label="归因权重"
          value={todayWeather() ? todayWeather()!.attributionWeight : '-'}
        />
      </div>

      <div class="card">
        <h3 class="card-title">发电偏差率规则</h3>
        <div style="background: var(--bg-color); padding: 16px; border-radius: 6px; margin-bottom: 16px;">
          <p style="margin-bottom: 8px;"><strong>计算公式:</strong></p>
          <code style="display: block; background: #fff; padding: 12px; border-radius: 4px;">
            偏差率 = (实际发电量 - 预期发电量) / 预期发电量 × 100%
          </code>
          <p style="margin-top: 16px; margin-bottom: 8px;"><strong>归因权重规则:</strong></p>
          <ul style="padding-left: 20px;">
            <li>晴天(晴): 权重 1.0 - 设备因素主导</li>
            <li>多云: 权重 0.85 - 设备因素为主</li>
            <li>阴雨: 权重 0.6 - 天气因素调整</li>
            <li>限电: 权重 0.4 - 外部因素主导</li>
            <li>雪天: 权重 0.5 - 天气因素调整</li>
          </ul>
          <p style="margin-top: 16px; color: var(--text-secondary);">
            <strong>说明:</strong> 当天气备注为阴雨或限电时，偏差归因权重需要调整。
            最终归因 = 设备因素 × 设备权重 + 天气因素 × 天气权重
          </p>
        </div>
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
                <th>状态</th>
              </tr>
            </thead>
            <tbody>
              <For each={Object.entries(deviationByArray())}>
                {([arrayId, stats]) => {
                  const curves = curveStore.curves().filter(c => c.arrayId === arrayId);
                  const avgRate = stats.avgDeviationRate;
                  let status = 'normal';
                  if (avgRate < -20) status = 'critical';
                  else if (avgRate < -10) status = 'warning';
                  else if (avgRate < 0) status = 'deviation';

                  return (
                    <tr style="cursor: pointer;" onClick={() => curves[0] && handleCurveClick(curves[0])}>
                      <td>{arrayId}</td>
                      <td>{stats.curveCount}</td>
                      <td>{stats.totalExpected}</td>
                      <td>{stats.totalActual}</td>
                      <td style={`color: ${avgRate < -10 ? 'var(--color-critical)' : avgRate < 0 ? 'var(--color-warning)' : 'inherit'}`}>
                        {avgRate}%
                      </td>
                      <td><Badge type={status} /></td>
                    </tr>
                  );
                }}
              </For>
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <h3 class="card-title">发电日曲线详情</h3>
        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>日期</th>
                <th>方阵</th>
                <th>预期(kWh)</th>
                <th>实际(kWh)</th>
                <th>偏差率</th>
                <th>峰值小时</th>
                <th>状态</th>
              </tr>
            </thead>
            <tbody>
              <For each={curveStore.curves().slice(0, 10)}>
                {(curve) => (
                  <tr style="cursor: pointer;" onClick={() => handleCurveClick(curve)}>
                    <td>{curve.date}</td>
                    <td>{curve.arrayName}</td>
                    <td>{curve.expectedOutput}</td>
                    <td>{curve.actualOutput}</td>
                    <td style={`color: ${curve.deviationRate < -10 ? 'var(--color-critical)' : 'inherit'}`}>
                      {curve.deviationRate}%
                    </td>
                    <td>{curve.peakHour}h</td>
                    <td><Badge type={curve.status} /></td>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <h3 class="card-title">天气备注</h3>
        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>日期</th>
                <th>天气</th>
                <th>温度</th>
                <th>辐照度</th>
                <th>负责人</th>
                <th>归因权重</th>
                <th>状态</th>
              </tr>
            </thead>
            <tbody>
              <For each={weatherStore.notes()}>
                {(weather) => (
                  <tr style="cursor: pointer;" onClick={() => handleWeatherClick(weather)}>
                    <td>{weather.date}</td>
                    <td>{getWeatherLabel(weather.weatherType)}</td>
                    <td>{weather.temperature}°C</td>
                    <td>{weather.irradiance} W/m²</td>
                    <td>{weather.responsible}</td>
                    <td>{weather.attributionWeight}</td>
                    <td><Badge type={weather.status} /></td>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={showCurveModal()}
        onClose={() => setShowCurveModal(false)}
        title="发电曲线详情"
      >
        <Show when={selectedCurve()}>
          {(curve) => (
            <div>
              <p><strong>方阵:</strong> {curve().arrayName}</p>
              <p><strong>日期:</strong> {curve().date}</p>
              <p><strong>预期发电量:</strong> {curve().expectedOutput} kWh</p>
              <p><strong>实际发电量:</strong> {curve().actualOutput} kWh</p>
              <p><strong>偏差率:</strong> <span style={`color: ${curve().deviationRate < -10 ? 'var(--color-critical)' : 'inherit'}`}>{curve().deviationRate}%</span></p>
              <p><strong>峰值小时:</strong> {curve().peakHour} h</p>

              <Show when={attributionExplanation(curve())}>
                {(exp) => (
                  <div style="margin-top: 16px; padding: 12px; background: var(--bg-color); border-radius: 6px;">
                    <p><strong>归因解释:</strong></p>
                    <p>{exp().reason}</p>
                    <p><strong>设备权重:</strong> {exp().deviceWeight}</p>
                    <p><strong>天气权重:</strong> {exp().weatherWeight}</p>
                  </div>
                )}
              </Show>

              <div style="margin-top: 16px;">
                <p><strong>分时数据:</strong></p>
                <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; max-height: 200px; overflow-y: auto;">
                  <For each={curve().curveData}>
                    {(data) => (
                      <div style="background: var(--bg-color); padding: 8px; border-radius: 4px; text-align: center;">
                        <div style="font-size: 12px; color: var(--text-secondary);">{data.hour}:00</div>
                        <div style="font-size: 13px;">预期: {data.expected}</div>
                        <div style="font-size: 13px; color: var(--color-primary);">实际: {data.actual}</div>
                      </div>
                    )}
                  </For>
                </div>
              </div>
            </div>
          )}
        </Show>
      </Modal>

      <Modal
        isOpen={showWeatherModal()}
        onClose={() => setShowWeatherModal(false)}
        title="天气备注详情"
      >
        <Show when={selectedWeather()}>
          {(weather) => (
            <div>
              <p><strong>日期:</strong> {weather().date}</p>
              <p><strong>天气:</strong> {getWeatherLabel(weather().weatherType)}</p>
              <p><strong>温度:</strong> {weather().temperature}°C</p>
              <p><strong>辐照度:</strong> {weather().irradiance} W/m²</p>
              <p><strong>负责人:</strong> {weather().responsible}</p>
              <p><strong>归因权重:</strong> {weather().attributionWeight}</p>
              <p><strong>备注:</strong> {weather().notes}</p>

              <Show when={isAdverseWeather(weather().weatherType)}>
                <div style="margin-top: 16px; padding: 12px; background: var(--color-warning-bg); border-radius: 6px;">
                  <p style="color: #8c6d1f;"><strong>注意:</strong> 当前天气为{getWeatherLabel(weather().weatherType)}，归因权重已调整。</p>
                  <p style="color: #8c6d1f; margin-top: 8px;">当天气备注为阴雨或限电时，偏差归因权重需要调整。</p>
                </div>
              </Show>
            </div>
          )}
        </Show>
      </Modal>
    </div>
  );
};

export default RuleExplanationPanel;
