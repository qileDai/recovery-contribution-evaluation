import { Component, For, Show, onMount } from 'solid-js';
import { useAuditLogs } from '../../stores';
import { StatCard } from '../../components';

export const AuditLogStream: Component = () => {
  const auditStore = useAuditLogs();

  onMount(() => {
    auditStore.refresh();
  });

  const handleExport = (format: 'json' | 'csv') => {
    const data = auditStore.exportLogs(format);
    const blob = new Blob([data], { type: format === 'json' ? 'application/json' : 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit_logs_${new Date().toISOString().split('T')[0]}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div class="page-header">
        <h1 class="page-title">审计日志流</h1>
        <p class="page-description">沉淀运维排程相关数据和记录</p>
      </div>

      <div class="stats-grid">
        <StatCard label="日志总数" value={auditStore.stats().total} />
        <StatCard label="今日日志" value={auditStore.stats().todayTotal} />
        <StatCard label="实体类型" value={auditStore.stats().entityTypes.length} />
        <StatCard label="操作人员" value={auditStore.stats().operators.length} />
      </div>

      <div class="card">
        <div class="flex-row" style="justify-content: space-between; margin-bottom: 16px;">
          <h3 class="card-title" style="margin: 0; padding: 0; border: none;">操作日志</h3>
          <div class="flex-row" style="gap: 8px;">
            <button class="btn btn-sm" onClick={() => handleExport('json')}>导出 JSON</button>
            <button class="btn btn-sm" onClick={() => handleExport('csv')}>导出 CSV</button>
          </div>
        </div>

        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>时间</th>
                <th>操作</th>
                <th>实体类型</th>
                <th>实体名称</th>
                <th>操作人</th>
                <th>详情</th>
              </tr>
            </thead>
            <tbody>
              <For each={auditStore.logs()}>
                {(log) => (
                  <tr>
                    <td>{log.timestamp.slice(0, 16)}</td>
                    <td>{log.action}</td>
                    <td>{log.entityType}</td>
                    <td>{log.entityName}</td>
                    <td>{log.operator}</td>
                    <td style="max-width: 300px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                      {log.details}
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

export default AuditLogStream;
