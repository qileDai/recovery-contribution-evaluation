import { Component, For, Show, createSignal, onMount } from 'solid-js';
import { useDeviationEvents, useConclusions } from '../../stores';
import { Badge, StatCard, Modal, FormInput, FormSelect, FormTextarea, EmptyState } from '../../components';
import { getPriorityLabel, getEventTypeLabel, getStatusLabel } from '../../utils/priority';
import { calculateRecoveryRate } from '../../utils/recovery';
import type { DeviationEvent, ProcessingConclusion } from '../../types';

export const AnomalyArchiveArea: Component = () => {
  const eventStore = useDeviationEvents();
  const conclusionStore = useConclusions();

  const [selectedEvent, setSelectedEvent] = createSignal<DeviationEvent | null>(null);
  const [showConclusionModal, setShowConclusionModal] = createSignal(false);
  const [statusFilter, setStatusFilter] = createSignal<string>('all');
  const [newConclusion, setNewConclusion] = createSignal<Partial<ProcessingConclusion>>({
    conclusionType: 'inverter_failure',
    recoveryAmount: 0,
    recoveryRate: 0,
    evaluation: 'good',
    analyst: ''
  });

  onMount(() => {
    eventStore.refresh();
    conclusionStore.refresh();
  });

  const filteredEvents = () => {
    const events = eventStore.events();
    if (statusFilter() === 'all') return events;
    return events.filter(e => e.status === statusFilter());
  };

  const getConclusionForEvent = (eventId: string) => {
    return conclusionStore.conclusions().find(c => c.eventId === eventId);
  };

  const handleOpenConclusion = (event: DeviationEvent) => {
    setSelectedEvent(event);
    setNewConclusion({
      eventId: event.id,
      eventCode: event.eventCode,
      batchId: `BATCH-${new Date().toISOString().split('T')[0].replace(/-/g, '')}`,
      conclusionType: 'inverter_failure',
      recoveryAmount: event.actualLoss,
      recoveryRate: 0,
      evaluation: 'good',
      analyst: '系统'
    });
    setShowConclusionModal(true);
  };

  const handleSaveConclusion = () => {
    const event = selectedEvent();
    if (!event) return;

    const recoveryRate = calculateRecoveryRate(
      newConclusion().recoveryAmount || 0,
      event.expectedLoss
    );

    conclusionStore.create({
      batchId: newConclusion().batchId || '',
      eventId: event.id,
      eventCode: event.eventCode,
      conclusionType: newConclusion().conclusionType as ProcessingConclusion['conclusionType'],
      recoveryAmount: newConclusion().recoveryAmount || 0,
      recoveryRate,
      evaluation: newConclusion().evaluation as ProcessingConclusion['evaluation'],
      analyst: newConclusion().analyst || '系统',
      auditStatus: 'pending'
    });

    eventStore.updateStatus(event.id, 'closed');
    setShowConclusionModal(false);
  };

  return (
    <div>
      <div class="page-header">
        <h1 class="page-title">异常归档区</h1>
        <p class="page-description">记录处理结论 - 处理偏差事件</p>
      </div>

      <div class="stats-grid">
        <StatCard label="事件总数" value={eventStore.stats().total} />
        <StatCard label="今日事件" value={eventStore.stats().todayTotal} />
        <StatCard label="待处理" value={eventStore.stats().pendingCount} color="var(--color-warning)" />
        <StatCard label="处理中" value={eventStore.stats().processingCount} color="var(--color-info)" />
        <StatCard label="严重事件" value={eventStore.stats().criticalCount} color="var(--color-critical)" />
        <StatCard label="处理结论" value={conclusionStore.stats().total} />
      </div>

      <div class="card">
        <div class="flex-row" style="justify-content: space-between; margin-bottom: 16px;">
          <h3 class="card-title" style="margin: 0; padding: 0; border: none;">偏差事件列表</h3>
          <select
            class="form-select"
            style="width: auto;"
            value={statusFilter()}
            onChange={(e) => setStatusFilter(e.currentTarget.value)}
          >
            <option value="all">全部状态</option>
            <option value="pending">待处理</option>
            <option value="processing">处理中</option>
            <option value="resolved">已解决</option>
            <option value="closed">已关闭</option>
          </select>
        </div>

        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>事件编码</th>
                <th>类型</th>
                <th>方阵</th>
                <th>逆变器</th>
                <th>严重程度</th>
                <th>预期损失</th>
                <th>实际损失</th>
                <th>归因</th>
                <th>状态</th>
                <th>结论</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <For each={filteredEvents()}>
                {(event) => {
                  const conclusion = getConclusionForEvent(event.id);
                  return (
                    <tr>
                      <td>{event.eventCode}</td>
                      <td>{getEventTypeLabel(event.deviationType)}</td>
                      <td>{event.arrayName}</td>
                      <td>{event.inverterName}</td>
                      <td><Badge type={event.severity} text={getPriorityLabel(event.severity)} /></td>
                      <td>{event.expectedLoss} kWh</td>
                      <td>{event.actualLoss} kWh</td>
                      <td>{event.attribution}</td>
                      <td><Badge type={event.status} text={getStatusLabel(event.status)} /></td>
                      <td>
                        <Show when={conclusion} fallback={<span style="color: var(--text-secondary);">暂无</span>}>
                          <Badge type={conclusion!.evaluation} />
                        </Show>
                      </td>
                      <td>
                        <div class="action-group">
                          <Show when={event.status !== 'closed'}>
                            <button
                              class="btn btn-sm btn-primary"
                              onClick={() => handleOpenConclusion(event)}
                            >
                              录入结论
                            </button>
                          </Show>
                          <Show when={event.status === 'pending'}>
                            <button
                              class="btn btn-sm"
                              onClick={() => eventStore.updateStatus(event.id, 'processing')}
                            >
                              处理中
                            </button>
                          </Show>
                        </div>
                      </td>
                    </tr>
                  );
                }}
              </For>
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={showConclusionModal()}
        onClose={() => setShowConclusionModal(false)}
        title="录入处理结论"
        footer={
          <>
            <button class="btn" onClick={() => setShowConclusionModal(false)}>取消</button>
            <button class="btn btn-primary" onClick={handleSaveConclusion}>保存</button>
          </>
        }
      >
        <Show when={selectedEvent()}>
          {(event) => (
            <div>
              <p style="margin-bottom: 16px;">
                <strong>事件:</strong> {event().eventCode} - {getEventTypeLabel(event().deviationType)}
              </p>
              <p style="margin-bottom: 16px;">
                <strong>预期损失:</strong> {event().expectedLoss} kWh | <strong>实际损失:</strong> {event().actualLoss} kWh
              </p>

              <div class="form-group">
                <label class="form-label">结论类型</label>
                <select
                  class="form-select"
                  value={newConclusion().conclusionType}
                  onChange={(e) => setNewConclusion({ ...newConclusion(), conclusionType: e.currentTarget.value as any })}
                >
                  <option value="inverter_failure">逆变器故障</option>
                  <option value="weather_impact">天气影响</option>
                  <option value="curtailment">限电</option>
                  <option value="efficiency_loss">效率损失</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">恢复贡献量 (kWh)</label>
                <input
                  type="number"
                  class="form-input"
                  value={newConclusion().recoveryAmount}
                  onInput={(e) => setNewConclusion({ ...newConclusion(), recoveryAmount: Number(e.currentTarget.value) })}
                />
              </div>

              <div class="form-group">
                <label class="form-label">评估等级</label>
                <select
                  class="form-select"
                  value={newConclusion().evaluation}
                  onChange={(e) => setNewConclusion({ ...newConclusion(), evaluation: e.currentTarget.value as any })}
                >
                  <option value="excellent">优秀</option>
                  <option value="good">良好</option>
                  <option value="fair">一般</option>
                  <option value="poor">较差</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">分析员</label>
                <input
                  type="text"
                  class="form-input"
                  value={newConclusion().analyst}
                  onInput={(e) => setNewConclusion({ ...newConclusion(), analyst: e.currentTarget.value })}
                />
              </div>
            </div>
          )}
        </Show>
      </Modal>
    </div>
  );
};

export default AnomalyArchiveArea;
