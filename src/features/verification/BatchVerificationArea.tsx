import { Component, For, Show, createSignal, onMount } from 'solid-js';
import { useWeatherNotes, useMaintenanceTasks } from '../../stores';
import { Badge, StatCard, Modal, FormInput, FormSelect, FormTextarea, EmptyState } from '../../components';
import { getWeatherLabel, getWeatherWeight, isAdverseWeather } from '../../utils/attribution';
import type { WeatherNote, WeatherType } from '../../types';

export const BatchVerificationArea: Component = () => {
  const weatherStore = useWeatherNotes();
  const taskStore = useMaintenanceTasks();

  const [selectedIds, setSelectedIds] = createSignal<string[]>([]);
  const [showAddModal, setShowAddModal] = createSignal(false);
  const [weatherFilter, setWeatherFilter] = createSignal<WeatherType | 'all'>('all');
  const [newWeather, setNewWeather] = createSignal<Partial<WeatherNote>>({
    weatherType: 'sunny',
    temperature: 25,
    irradiance: 800,
    responsible: '',
    notes: '',
    status: 'active'
  });

  onMount(() => {
    weatherStore.refresh();
    taskStore.refresh();
  });

  const filteredNotes = () => {
    const notes = weatherStore.notes();
    if (weatherFilter() === 'all') return notes;
    return notes.filter(n => n.weatherType === weatherFilter());
  };

  const toggleSelect = (id: string) => {
    const current = selectedIds();
    if (current.includes(id)) {
      setSelectedIds(current.filter(i => i !== id));
    } else {
      setSelectedIds([...current, id]);
    }
  };

  const selectAll = () => {
    setSelectedIds(filteredNotes().map(n => n.id));
  };

  const batchAdjustWeather = (type: WeatherType) => {
    weatherStore.batchAdjustWeight(selectedIds(), type);
    setSelectedIds([]);
  };

  const handleAddWeather = () => {
    const today = new Date().toISOString().split('T')[0];
    weatherStore.create({
      date: today,
      weatherType: newWeather().weatherType as WeatherType,
      temperature: newWeather().temperature || 25,
      irradiance: newWeather().irradiance || 800,
      responsible: newWeather().responsible || '系统',
      notes: newWeather().notes || '',
      status: 'active'
    });
    setShowAddModal(false);
    setNewWeather({
      weatherType: 'sunny',
      temperature: 25,
      irradiance: 800,
      responsible: '',
      notes: '',
      status: 'active'
    });
  };

  return (
    <div>
      <div class="page-header">
        <h1 class="page-title">批量校验区</h1>
        <p class="page-description">安排运维任务 - 处理天气备注</p>
      </div>

      <div class="stats-grid">
        <StatCard label="天气备注总数" value={weatherStore.stats().total} />
        <StatCard label="今日活跃" value={weatherStore.stats().todayActive} />
        <StatCard
          label="阴雨天气"
          value={weatherStore.stats().rainyCount}
          color={weatherStore.stats().rainyCount > 0 ? 'var(--color-info)' : 'inherit'}
        />
        <StatCard
          label="限电天气"
          value={weatherStore.stats().curtailedCount}
          color={weatherStore.stats().curtailedCount > 0 ? 'var(--color-warning)' : 'inherit'}
        />
        <StatCard label="待分配任务" value={taskStore.stats().pendingCount} />
        <StatCard label="进行中任务" value={taskStore.stats().inProgressCount} />
      </div>

      <div class="card">
        <div class="flex-row" style="justify-content: space-between; margin-bottom: 16px;">
          <h3 class="card-title" style="margin: 0; padding: 0; border: none;">天气备注管理</h3>
          <div class="flex-row" style="gap: 12px;">
            <select
              class="form-select"
              style="width: auto;"
              value={weatherFilter()}
              onChange={(e) => setWeatherFilter(e.currentTarget.value as WeatherType | 'all')}
            >
              <option value="all">全部天气</option>
              <option value="sunny">晴天</option>
              <option value="cloudy">多云</option>
              <option value="rainy">阴雨</option>
              <option value="snowy">雪天</option>
              <option value="curtailed">限电</option>
            </select>
            <button class="btn btn-primary" onClick={() => setShowAddModal(true)}>新增天气备注</button>
          </div>
        </div>

        <div style="margin-bottom: 16px;">
          <span style="margin-right: 12px;">已选择 {selectedIds().length} 项</span>
          <button class="btn btn-sm" onClick={selectAll}>全选</button>
          <Show when={selectedIds().length > 0}>
            <button class="btn btn-sm" onClick={() => batchAdjustWeather('sunny')}>批量设为晴天</button>
            <button class="btn btn-sm" onClick={() => batchAdjustWeather('cloudy')}>批量设为多云</button>
            <button class="btn btn-sm" onClick={() => batchAdjustWeather('rainy')}>批量设为阴雨</button>
            <button class="btn btn-sm" onClick={() => batchAdjustWeather('curtailed')}>批量设为限电</button>
          </Show>
        </div>

        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th style="width: 40px;"></th>
                <th>日期</th>
                <th>天气</th>
                <th>温度</th>
                <th>辐照度</th>
                <th>负责人</th>
                <th>归因权重</th>
                <th>状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <For each={filteredNotes()}>
                {(weather) => (
                  <tr>
                    <td>
                      <input
                        type="checkbox"
                        class="checkbox"
                        checked={selectedIds().includes(weather.id)}
                        onChange={() => toggleSelect(weather.id)}
                      />
                    </td>
                    <td>{weather.date}</td>
                    <td>
                      <span style={`color: ${isAdverseWeather(weather.weatherType) ? 'var(--color-warning)' : 'inherit'}`}>
                        {getWeatherLabel(weather.weatherType)}
                      </span>
                    </td>
                    <td>{weather.temperature}°C</td>
                    <td>{weather.irradiance} W/m²</td>
                    <td>{weather.responsible}</td>
                    <td>
                      <span style={`color: ${weather.attributionWeight < 0.7 ? 'var(--color-warning)' : 'inherit'}`}>
                        {weather.attributionWeight}
                      </span>
                    </td>
                    <td><Badge type={weather.status} /></td>
                    <td>
                      <button
                        class="btn btn-sm"
                        onClick={() => weatherStore.updateStatus(weather.id, 'archived')}
                      >
                        归档
                      </button>
                    </td>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={showAddModal()}
        onClose={() => setShowAddModal(false)}
        title="新增天气备注"
        footer={
          <>
            <button class="btn" onClick={() => setShowAddModal(false)}>取消</button>
            <button class="btn btn-primary" onClick={handleAddWeather}>确认</button>
          </>
        }
      >
        <div class="form-group">
          <label class="form-label">天气类型</label>
          <select
            class="form-select"
            value={newWeather().weatherType}
            onChange={(e) => setNewWeather({ ...newWeather(), weatherType: e.currentTarget.value as WeatherType })}
          >
            <option value="sunny">晴天</option>
            <option value="cloudy">多云</option>
            <option value="rainy">阴雨</option>
            <option value="snowy">雪天</option>
            <option value="curtailed">限电</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">温度 (°C)</label>
          <input
            type="number"
            class="form-input"
            value={newWeather().temperature}
            onInput={(e) => setNewWeather({ ...newWeather(), temperature: Number(e.currentTarget.value) })}
          />
        </div>
        <div class="form-group">
          <label class="form-label">辐照度 (W/m²)</label>
          <input
            type="number"
            class="form-input"
            value={newWeather().irradiance}
            onInput={(e) => setNewWeather({ ...newWeather(), irradiance: Number(e.currentTarget.value) })}
          />
        </div>
        <div class="form-group">
          <label class="form-label">负责人</label>
          <input
            type="text"
            class="form-input"
            value={newWeather().responsible}
            onInput={(e) => setNewWeather({ ...newWeather(), responsible: e.currentTarget.value })}
          />
        </div>
        <div class="form-group">
          <label class="form-label">备注</label>
          <textarea
            class="form-textarea"
            value={newWeather().notes}
            onInput={(e) => setNewWeather({ ...newWeather(), notes: e.currentTarget.value })}
          />
        </div>
      </Modal>
    </div>
  );
};

export default BatchVerificationArea;
