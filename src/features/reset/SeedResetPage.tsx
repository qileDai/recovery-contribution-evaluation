import { Component, For, Show, createSignal, onMount } from 'solid-js';
import { useComponentArrays, useInverters, usePowerCurves, useWeatherNotes, useDeviationEvents, useMaintenanceTasks, useConclusions } from '../../stores';
import { resetSeedData } from '../../data/seed';
import { Badge, StatCard, Modal, FormSelect, FormInput, EmptyState } from '../../components';
import type { ComponentArray, RiskLevel } from '../../types';

export const SeedResetPage: Component = () => {
  const arrayStore = useComponentArrays();
  const inverterStore = useInverters();
  const curveStore = usePowerCurves();
  const weatherStore = useWeatherNotes();
  const eventStore = useDeviationEvents();
  const taskStore = useMaintenanceTasks();
  const conclusionStore = useConclusions();

  const [showResetModal, setShowResetModal] = createSignal(false);
  const [resetType, setResetType] = createSignal<'full' | 'partial'>('full');
  const [selectedEntities, setSelectedEntities] = createSignal<string[]>(['inverters', 'arrays', 'curves', 'weather', 'events', 'tasks', 'conclusions']);
  const [showAddModal, setShowAddModal] = createSignal(false);
  const [editingArray, setEditingArray] = createSignal<ComponentArray | null>(null);
  const [newArray, setNewArray] = createSignal<Partial<ComponentArray>>({
    name: '',
    location: '',
    capacity: 0,
    riskLevel: 'medium',
    inverterCount: 0,
    currentEfficiency: 0,
    healthScore: 0
  });

  onMount(() => {
    arrayStore.refresh();
    inverterStore.refresh();
    curveStore.refresh();
    weatherStore.refresh();
    eventStore.refresh();
    taskStore.refresh();
    conclusionStore.refresh();
  });

  const handleReset = () => {
    resetSeedData();
    arrayStore.refresh();
    inverterStore.refresh();
    curveStore.refresh();
    weatherStore.refresh();
    eventStore.refresh();
    taskStore.refresh();
    conclusionStore.refresh();
    setShowResetModal(false);
  };

  const toggleEntity = (entity: string) => {
    const current = selectedEntities();
    if (current.includes(entity)) {
      setSelectedEntities(current.filter(e => e !== entity));
    } else {
      setSelectedEntities([...current, entity]);
    }
  };

  const handleAddArray = () => {
    if (!newArray().name || !newArray().location) return;
    arrayStore.create({
      name: newArray().name!,
      location: newArray().location!,
      capacity: newArray().capacity || 0,
      riskLevel: newArray().riskLevel as RiskLevel || 'medium',
      inverterCount: newArray().inverterCount || 0,
      currentEfficiency: newArray().currentEfficiency || 0,
      healthScore: newArray().healthScore || 0
    });
    setShowAddModal(false);
    setNewArray({
      name: '',
      location: '',
      capacity: 0,
      riskLevel: 'medium',
      inverterCount: 0,
      currentEfficiency: 0,
      healthScore: 0
    });
  };

  const handleEditArray = (array: ComponentArray) => {
    setEditingArray(array);
    setNewArray({
      name: array.name,
      location: array.location,
      capacity: array.capacity,
      riskLevel: array.riskLevel,
      inverterCount: array.inverterCount,
      currentEfficiency: array.currentEfficiency,
      healthScore: array.healthScore
    });
    setShowAddModal(true);
  };

  const handleUpdateArray = () => {
    if (!editingArray() || !newArray().name) return;
    arrayStore.update(editingArray()!.id, {
      name: newArray().name!,
      location: newArray().location!,
      capacity: newArray().capacity || 0,
      riskLevel: newArray().riskLevel as RiskLevel,
      inverterCount: newArray().inverterCount || 0,
      currentEfficiency: newArray().currentEfficiency || 0,
      healthScore: newArray().healthScore || 0
    });
    setShowAddModal(false);
    setEditingArray(null);
    setNewArray({
      name: '',
      location: '',
      capacity: 0,
      riskLevel: 'medium',
      inverterCount: 0,
      currentEfficiency: 0,
      healthScore: 0
    });
  };

  const handleDeleteArray = (id: string) => {
    arrayStore.delete(id);
  };

  const getRiskLevelColor = (level: RiskLevel) => {
    switch (level) {
      case 'critical': return 'var(--color-critical)';
      case 'high': return 'var(--color-warning)';
      case 'medium': return 'var(--color-info)';
      case 'low': return 'var(--color-success)';
    }
  };

  const getTotalStats = () => {
    return {
      arrays: arrayStore.arrays().length,
      inverters: inverterStore.inverters().length,
      curves: curveStore.curves().length,
      weather: weatherStore.notes().length,
      events: eventStore.events().length,
      tasks: taskStore.tasks().length,
      conclusions: conclusionStore.conclusions().length
    };
  };

  const stats = () => getTotalStats();

  return (
    <div>
      <div class="page-header">
        <h1 class="page-title">Seed 重置页</h1>
        <p class="page-description">沉淀组件方阵相关数据和记录 - 数据初始化与重置</p>
      </div>

      <div class="stats-grid">
        <StatCard label="组件方阵" value={stats().arrays} />
        <StatCard label="逆变器" value={stats().inverters} />
        <StatCard label="发电曲线" value={stats().curves} />
        <StatCard label="天气备注" value={stats().weather} />
        <StatCard label="偏差事件" value={stats().events} />
        <StatCard label="运维任务" value={stats().tasks} />
        <StatCard label="处理结论" value={stats().conclusions} />
      </div>

      <div class="seed-section">
        <div class="seed-actions">
          <h3>数据重置</h3>
          <p class="section-desc">重置所有业务数据到初始状态，包括组件方阵及相关数据</p>
          <button class="btn-danger" onClick={() => setShowResetModal(true)}>
            重新初始化数据
          </button>
        </div>

        <div class="array-management">
          <div class="array-header">
            <h3>组件方阵管理</h3>
            <button class="btn-primary" onClick={() => setShowAddModal(true)}>
              新增方阵
            </button>
          </div>

          <Show
            when={arrayStore.arrays().length > 0}
            fallback={<EmptyState message="暂无组件方阵数据" />}
          >
            <div class="array-grid">
              <For each={arrayStore.arrays()}>
                {(array) => (
                  <div class="array-card">
                    <div class="array-card-header">
                      <h4>{array.name}</h4>
                      <Badge
                        type={array.riskLevel === 'critical' ? 'critical' : array.riskLevel === 'high' ? 'warning' : array.riskLevel === 'medium' ? 'info' : 'success'}
                      >
                        {array.riskLevel === 'critical' ? '极高风险' :
                         array.riskLevel === 'high' ? '高风险' :
                         array.riskLevel === 'medium' ? '中风险' : '低风险'}
                      </Badge>
                    </div>
                    <div class="array-card-body">
                      <div class="array-info-row">
                        <span class="label">位置：</span>
                        <span class="value">{array.location}</span>
                      </div>
                      <div class="array-info-row">
                        <span class="label">容量：</span>
                        <span class="value">{array.capacity} kW</span>
                      </div>
                      <div class="array-info-row">
                        <span class="label">逆变器数量：</span>
                        <span class="value">{array.inverterCount} 台</span>
                      </div>
                      <div class="array-info-row">
                        <span class="label">当前效率：</span>
                        <span class="value" style={{ color: array.currentEfficiency < 75 ? 'var(--color-critical)' : 'inherit' }}>
                          {array.currentEfficiency.toFixed(1)}%
                        </span>
                      </div>
                      <div class="array-info-row">
                        <span class="label">健康评分：</span>
                        <span class="value" style={{ color: array.healthScore < 60 ? 'var(--color-critical)' : 'inherit' }}>
                          {array.healthScore}
                        </span>
                      </div>
                      <div class="array-info-row">
                        <span class="label">最后维护：</span>
                        <span class="value">{array.lastMaintenanceDate || '未维护'}</span>
                      </div>
                    </div>
                    <div class="array-card-footer">
                      <button class="btn-small" onClick={() => handleEditArray(array)}>
                        编辑
                      </button>
                      <button class="btn-small btn-danger-small" onClick={() => handleDeleteArray(array.id)}>
                        删除
                      </button>
                    </div>
                  </div>
                )}
              </For>
            </div>
          </Show>
        </div>
      </div>

      <Show when={showResetModal()}>
        <Modal
          title="确认重置数据"
          onClose={() => setShowResetModal(false)}
        >
          <div class="reset-confirm">
            <p class="warning-text">⚠️ 此操作将重置所有业务数据，确定要继续吗？</p>

            <div class="reset-type-selection">
              <FormSelect
                label="重置模式"
                value={resetType()}
                onChange={(v) => setResetType(v as 'full' | 'partial')}
                options={[
                  { value: 'full', label: '完全重置 - 重置所有数据' },
                  { value: 'partial', label: '部分重置 - 仅重置选中项' }
                ]}
              />
            </div>

            <Show when={resetType() === 'partial'}>
              <div class="entity-selection">
                <p>选择要重置的数据类型：</p>
                <div class="checkbox-grid">
                  <label class="checkbox-item">
                    <input
                      type="checkbox"
                      checked={selectedEntities().includes('inverters')}
                      onChange={() => toggleEntity('inverters')}
                    />
                    <span>逆变器 ({stats().inverters})</span>
                  </label>
                  <label class="checkbox-item">
                    <input
                      type="checkbox"
                      checked={selectedEntities().includes('arrays')}
                      onChange={() => toggleEntity('arrays')}
                    />
                    <span>组件方阵 ({stats().arrays})</span>
                  </label>
                  <label class="checkbox-item">
                    <input
                      type="checkbox"
                      checked={selectedEntities().includes('curves')}
                      onChange={() => toggleEntity('curves')}
                    />
                    <span>发电曲线 ({stats().curves})</span>
                  </label>
                  <label class="checkbox-item">
                    <input
                      type="checkbox"
                      checked={selectedEntities().includes('weather')}
                      onChange={() => toggleEntity('weather')}
                    />
                    <span>天气备注 ({stats().weather})</span>
                  </label>
                  <label class="checkbox-item">
                    <input
                      type="checkbox"
                      checked={selectedEntities().includes('events')}
                      onChange={() => toggleEntity('events')}
                    />
                    <span>偏差事件 ({stats().events})</span>
                  </label>
                  <label class="checkbox-item">
                    <input
                      type="checkbox"
                      checked={selectedEntities().includes('tasks')}
                      onChange={() => toggleEntity('tasks')}
                    />
                    <span>运维任务 ({stats().tasks})</span>
                  </label>
                  <label class="checkbox-item">
                    <input
                      type="checkbox"
                      checked={selectedEntities().includes('conclusions')}
                      onChange={() => toggleEntity('conclusions')}
                    />
                    <span>处理结论 ({stats().conclusions})</span>
                  </label>
                </div>
              </div>
            </Show>

            <div class="modal-actions">
              <button class="btn-secondary" onClick={() => setShowResetModal(false)}>
                取消
              </button>
              <button class="btn-danger" onClick={handleReset}>
                确认重置
              </button>
            </div>
          </div>
        </Modal>
      </Show>

      <Show when={showAddModal()}>
        <Modal
          title={editingArray() ? '编辑组件方阵' : '新增组件方阵'}
          onClose={() => {
            setShowAddModal(false);
            setEditingArray(null);
            setNewArray({
              name: '',
              location: '',
              capacity: 0,
              riskLevel: 'medium',
              inverterCount: 0,
              currentEfficiency: 0,
              healthScore: 0
            });
          }}
        >
          <div class="array-form">
            <FormInput
              label="方阵名称"
              value={newArray().name || ''}
              onInput={(v) => setNewArray(prev => ({ ...prev, name: v }))}
              placeholder="例如：大兴场站E区"
            />
            <FormInput
              label="位置"
              value={newArray().location || ''}
              onInput={(v) => setNewArray(prev => ({ ...prev, location: v }))}
              placeholder="例如：北京市大兴区"
            />
            <FormInput
              label="容量 (kW)"
              type="number"
              value={String(newArray().capacity || 0)}
              onInput={(v) => setNewArray(prev => ({ ...prev, capacity: Number(v) }))}
            />
            <FormSelect
              label="风险等级"
              value={newArray().riskLevel || 'medium'}
              onChange={(v) => setNewArray(prev => ({ ...prev, riskLevel: v as RiskLevel }))}
              options={[
                { value: 'critical', label: '极高风险' },
                { value: 'high', label: '高风险' },
                { value: 'medium', label: '中风险' },
                { value: 'low', label: '低风险' }
              ]}
            />
            <FormInput
              label="逆变器数量"
              type="number"
              value={String(newArray().inverterCount || 0)}
              onInput={(v) => setNewArray(prev => ({ ...prev, inverterCount: Number(v) }))}
            />
            <FormInput
              label="当前效率 (%)"
              type="number"
              value={String(newArray().currentEfficiency || 0)}
              onInput={(v) => setNewArray(prev => ({ ...prev, currentEfficiency: Number(v) }))}
            />
            <FormInput
              label="健康评分"
              type="number"
              value={String(newArray().healthScore || 0)}
              onInput={(v) => setNewArray(prev => ({ ...prev, healthScore: Number(v) }))}
            />
            <div class="modal-actions">
              <button class="btn-secondary" onClick={() => {
                setShowAddModal(false);
                setEditingArray(null);
              }}>
                取消
              </button>
              <button
                class="btn-primary"
                onClick={editingArray() ? handleUpdateArray : handleAddArray}
              >
                {editingArray() ? '更新' : '添加'}
              </button>
            </div>
          </div>
        </Modal>
      </Show>
    </div>
  );
};