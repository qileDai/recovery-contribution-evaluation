import { Component, JSX } from 'solid-js';
import { A, useLocation } from '@solidjs/router';
import './Layout.css';

interface LayoutProps {
  children: JSX.Element;
}

export const Layout: Component<LayoutProps> = (props) => {
  const location = useLocation();

  const isActive = (path: string) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <div class="layout">
      <aside class="sidebar">
        <div class="sidebar-header">
          <h1 class="logo">恢复贡献评估</h1>
          <p class="subtitle">光伏电站运维系统</p>
        </div>
        <nav class="sidebar-nav">
          <A href="/" class={`nav-item ${isActive('/')}`}>
            <span class="nav-icon">📋</span>
            <span class="nav-text">专项复核台</span>
          </A>
          <A href="/rules" class={`nav-item ${isActive('/rules')}`}>
            <span class="nav-icon">📊</span>
            <span class="nav-text">规则解释面板</span>
          </A>
          <A href="/verification" class={`nav-item ${isActive('/verification')}`}>
            <span class="nav-icon">✓</span>
            <span class="nav-text">批量校验区</span>
          </A>
          <A href="/archive" class={`nav-item ${isActive('/archive')}`}>
            <span class="nav-icon">📁</span>
            <span class="nav-text">异常归档区</span>
          </A>
          <A href="/audit" class={`nav-item ${isActive('/audit')}`}>
            <span class="nav-icon">📝</span>
            <span class="nav-text">审计日志流</span>
          </A>
          <A href="/statistics" class={`nav-item ${isActive('/statistics')}`}>
            <span class="nav-icon">📈</span>
            <span class="nav-text">趋势统计区</span>
          </A>
          <A href="/export" class={`nav-item ${isActive('/export')}`}>
            <span class="nav-icon">📤</span>
            <span class="nav-text">导出报表区</span>
          </A>
          <A href="/reset" class={`nav-item ${isActive('/reset')}`}>
            <span class="nav-icon">🔄</span>
            <span class="nav-text">Seed 重置页</span>
          </A>
        </nav>
        <div class="sidebar-footer">
          <p>版本 1.0.0</p>
        </div>
      </aside>
      <main class="main-content">
        {props.children}
      </main>
    </div>
  );
};