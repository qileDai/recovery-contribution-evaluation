import { Component, For, Show, createSignal, onMount } from 'solid-js';
import { useInverters, useDeviationEvents, useMaintenanceTasks } from '../../stores';
import { Badge, StatCard, Modal, FormInput, FormSelect, FormTextarea, EmptyState } from '../../components';
import { getPriorityLabel, getEventTypeLabel, getStatusLabel } from '../../utils/priority';
import { checkInverterAlert, checkDeviationAlert } from '../../utils/alert';
import type { Inverter, DeviationEvent, MaintenanceTask } from '../../types';

export const SpecialReviewStation: Component = () => {
  const inverterStore = useInverters();
  const eventStore = useDeviationEvents();
  const taskStore = useMaintenanceTasks();

  const [selectedIds, setSelectedIds] = createSignal<string[]>([]);
  const [showAddModal, setShowAddModal] = createSignal(false);
  const [filter, setFilter] = createSignal<'all' | 'critical' | 'pending'>('all');

  onMount(() => {
    inverterStore.refresh();
    eventStore.refresh();
  });

  const alerts = () => {
    const invAlerts = inverterStore.inverters().flatMap(inv => {
      const alert = checkInverterAlert(inv);
      return alert ? [{ ...alert, inverterId: inv.id }] : [];
    });
    const eventAlerts = eventStore.events()
      .filter(e => e.status === 'pending' || e.status === 'processing')
      .map(e => ({
        level: e.severity as 'critical' | 'warning' | 'info',
        message: `${e.eventCode} - ${getEventTypeLabel(e.deviationType)}`,
        hitReason: `${getPriorityLabel(e.severity)}优先级偏差事件`,
        entityId: e.id,
        entityType: 'DeviationEvent' as const
      }));
    return [...invAlerts, ...eventAlerts].sort((a, b) => {
      const order = { critical: 0, warning: 1, info: 2 };
      return order[a.level] - order[b.level];
    });
  };

  const filteredInverters = () => {
    let inverters = inverterStore.inverters();
    if (filter() === 'critical') {
      inverters = inverters.filter(inv => inv.status === 'offline' || inv.status === 'fault');
    }
    return inverters;
  };

  const pendingEvents = () => {
    let events = eventStore.events().filter(e => e.status !== 'closed');
    if (filter() === 'critical') {
      events = events.filter(e => e.severity === 'critical');
    }
    if (filter() === 'pending') {
      events = events.filter(e => e.status === 'pending');
    }
    return eventStore.getSortedByPriority().filter(e => events.some(ev => ev.id === e.id));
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
    const ids = filteredInverters().map(inv => inv.id);
    setSelectedIds(ids);
  };

  const batchProcess = (status: Inverter['status']) => {
    inverterStore.batchUpdateStatus(selectedIds(), status);
    setSelectedIds([]);
  };

  return (
    <div>
      <div class="page-header">
        <h1 class="page-title">专项复核台</h1>
        <p class="page-description">识别发电偏差，处理逆变器异常 - 异常分诊队列</p>
      </div>

      <div class="stats-grid">
        <StatCard
          label="逆变器总数"
          value={inverterStore.stats().total}
        />
        <StatCard
          label="在线数量"
          value={inverterStore.stats().online}
          color="var(--color-success)"
        />
        <StatCard
          label="离线数量"
          value={inverterStore.stats().offline}
          color="var(--color-critical)"
        />
        <StatCard
          label="故障数量"
          value={inverterStore.stats().fault}
          color="var(--color-high)"
        />
        <StatCard
          label="待处理事件"
          value={eventStore.stats().pendingCount}
          color="var(--color-warning)"
        />
        <StatCard
          label="处理中事件"
          value={eventStore.stats().processingCount}
          color="var(--color-info)"
        />
      </div>

      <Show when={alerts().length > 0}>
        <div class="card">
          <h3 class="card-title">实时告警</h3>
          <For each={alerts().slice(0, 5)}>
            {(alert) => (
              <div class={`alert-box alert-${alert.level}`}>
                <strong>{alert.message}</strong>
                <p style="font-size: 12px; margin-top: 4px;">命中原因: {alert.hitReason}</p>
              </div>
            )}
          </For>
        </div>
      </Show>

      <div class="card">
        <div class="flex-row" style="justify-content: space-between; margin-bottom: 16px;">
          <h3 class="card-title" style="margin: 0; padding: 0; border: none;">异常分诊队列</h3>
          <div class="flex-row" style="gap: 12px;">
            <select
              class="form-select"
              style="width: auto;"
              value={filter()}
              onChange={(e) => setFilter(e.currentTarget.value as any)}
            >
              <option value="all">全部</option>
              <option value="critical">紧急/离线</option>
              <option value="pending">待处理</option>
            </select>
            <button class="btn btn-primary" onClick={() => setShowAddModal(true)}>新增偏差事件</button>
          </div>
        </div>

        <div class="triage-grid">
          <For each={pendingEvents()}>
            {(event) => (
              <div class={`triage-card ${event.severity}`}>
                <div class="triage-card-header">
                  <span class="triage-card-title">{event.eventCode}</span>
                  <Badge type={event.severity} text={getPriorityLabel(event.severity)} />
                </div>
                <div class="triage-card-body">
                  <p><strong>类型:</strong> {getEventTypeLabel(event.deviationType)}</p>
                  <p><strong>方阵:</strong> {event.arrayName}</p>
                  <p><strong>逆变器:</strong> {event.inverterName}</p>
                  <p><strong>时段:</strong> {event.timeWindow.start.slice(0, 16)} ~ {event.timeWindow.end.slice(0, 16)}</p>
                  <p><strong>损失:</strong> 预期 {event.expectedLoss} kWh / 实际 {event.actualLoss} kWh</p>
                </div>
                <div class="triage-card-footer">
                  <Badge type={event.status} text={getStatusLabel(event.status)} />
                  <div class="action-group">
                    <Show when={event.status === 'pending'}>
                      <button
                        class="btn btn-sm btn-primary"
                        onClick={() => eventStore.updateStatus(event.id, 'processing')}
                      >
                        开始处理
                      </button>
                    </Show>
                    <Show when={event.status === 'processing'}>
                      <button
                        class="btn btn-sm btn-success"
                        onClick={() => eventStore.updateStatus(event.id, 'resolved')}
                      >
                        标记解决
                      </button>
                    </Show>
                  </div>
                </div>
              </div>
            )}
          </For>
        </div>

        <Show when={pendingEvents().length === 0}>
          <EmptyState message="暂无待处理偏差事件" />
        </Show>
      </div>

      <div class="card" style="margin-top: 24px;">
        <h3 class="card-title">逆变器状态</h3>

        <div style="margin-bottom: 16px;">
          <span style="margin-right: 12px;">已选择 {selectedIds().length} 项</span>
          <button class="btn btn-sm" onClick={selectAll}>全选</button>
          <Show when={selectedIds().length > 0}>
            <button class="btn btn-sm" onClick={() => batchProcess('online')}>批量上线</button>
            <button class="btn btn-sm" onClick={() => batchProcess('maintenance')}>批量维护</button>
          </Show>
        </div>

        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th style="width: 40px;"></th>
                <th>编号</th>
                <th>名称</th>
                <th>所属方阵</th>
                <th>状态</th>
                <th>今日发电量</th>
                <th>更新时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <For each={filteredInverters()}>
                {(inverter) => (
                  <tr>
                    <td>
                      <input
                        type="checkbox"
                        class="checkbox"
                        checked={selectedIds().includes(inverter.id)}
                        onChange={() => toggleSelect(inverter.id)}
                      />
                    </td>
                    <td>{inverter.code}</td>
                    <td>{inverter.name}</td>
                    <td>{inverter.arrayId}</td>
                    <td><Badge type={inverter.status} /></td>
                    <td>{inverter.todayGeneration} kWh</td>
                    <td>{inverter.lastUpdateTime.slice(0, 16)}</td>
                    <td>
                      <div class="action-group">
                        <Show when={inverter.status !== 'online'}>
                          <button
                            class="btn btn-sm btn-success"
                            onClick={() => inverterStore.updateStatus(inverter.id, 'online')}
                          >
                            上线
                          </button>
                        </Show>
                        <Show when={inverter.status !== 'maintenance'}>
                          <button
                            class="btn btn-sm"
                            onClick={() => inverterStore.updateStatus(inverter.id, 'maintenance')}
                          >
                            维护
                          </button>
                        </Show>
                        <Show when={inverter.status !== 'offline'}>
                          <button
                            class="btn btn-sm btn-danger"
                            onClick={() => inverterStore.updateStatus(inverter.id, 'offline')}
                          >
                            离线
                          </button>
                        </Show>
                      </div>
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
        title="新增偏差事件"
        footer={
          <>
            <button class="btn" onClick={() => setShowAddModal(false)}>取消</button>
            <button class="btn btn-primary" onClick={() => setShowAddModal(false)}>确认</button>
          </>
        }
      >
        <p>偏差事件表单 - 可扩展字段</p>
      </Modal>
    </div>
  );
};

export default SpecialReviewStation;
