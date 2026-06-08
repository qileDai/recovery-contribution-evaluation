import { Component, JSX, Show, createSignal } from 'solid-js';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: JSX.Element;
  footer?: JSX.Element;
}

export const Modal: Component<ModalProps> = (props) => {
  return (
    <Show when={props.isOpen}>
      <div class="modal-overlay" onClick={props.onClose}>
        <div class="modal" onClick={(e) => e.stopPropagation()}>
          <div class="modal-header">
            <h3 class="modal-title">{props.title}</h3>
            <button class="modal-close" onClick={props.onClose}>&times;</button>
          </div>
          <div class="modal-body">{props.children}</div>
          <Show when={props.footer}>
            <div class="modal-footer">{props.footer}</div>
          </Show>
        </div>
      </div>
    </Show>
  );
};

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  danger?: boolean;
}

export const ConfirmModal: Component<ConfirmModalProps> = (props) => {
  return (
    <Modal
      isOpen={props.isOpen}
      onClose={props.onClose}
      title={props.title}
      footer={
        <>
          <button class="btn" onClick={props.onClose}>{props.cancelText || '取消'}</button>
          <button
            class={`btn ${props.danger ? 'btn-danger' : 'btn-primary'}`}
            onClick={() => { props.onConfirm(); props.onClose(); }}
          >
            {props.confirmText || '确定'}
          </button>
        </>
      }
    >
      <p>{props.message}</p>
    </Modal>
  );
};

interface FormInputProps {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  type?: 'text' | 'number' | 'date';
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
}

export const FormInput: Component<FormInputProps> = (props) => {
  return (
    <div class="form-group">
      <label class="form-label">
        {props.label}
        {props.required && <span style="color: #ff4d4f; margin-left: 4px;">*</span>}
      </label>
      <input
        type={props.type || 'text'}
        class="form-input"
        value={props.value}
        onInput={(e) => props.onChange(e.currentTarget.value)}
        placeholder={props.placeholder}
        required={props.required}
        disabled={props.disabled}
      />
    </div>
  );
};

interface FormSelectProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  required?: boolean;
  disabled?: boolean;
}

export const FormSelect: Component<FormSelectProps> = (props) => {
  return (
    <div class="form-group">
      <label class="form-label">
        {props.label}
        {props.required && <span style="color: #ff4d4f; margin-left: 4px;">*</span>}
      </label>
      <select
        class="form-select"
        value={props.value}
        onChange={(e) => props.onChange(e.currentTarget.value)}
        required={props.required}
        disabled={props.disabled}
      >
        {props.options.map((opt) => (
          <option value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
  );
};

interface FormTextareaProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}

export const FormTextarea: Component<FormTextareaProps> = (props) => {
  return (
    <div class="form-group">
      <label class="form-label">{props.label}</label>
      <textarea
        class="form-textarea"
        value={props.value}
        onInput={(e) => props.onChange(e.currentTarget.value)}
        placeholder={props.placeholder}
        rows={props.rows || 3}
      />
    </div>
  );
};

interface StatCardProps {
  label: string;
  value: string | number;
  change?: string;
  color?: string;
}

export const StatCard: Component<StatCardProps> = (props) => {
  return (
    <div class="stat-card">
      <div class="stat-label">{props.label}</div>
      <div class="stat-value" style={props.color ? `color: ${props.color}` : ''}>
        {props.value}
      </div>
      <Show when={props.change}>
        <div class="stat-change">{props.change}</div>
      </Show>
    </div>
  );
};

interface BadgeProps {
  type: string;
  text?: string;
}

export const Badge: Component<BadgeProps> = (props) => {
  const getClass = () => `badge badge-${props.type}`;
  const getText = () => props.text || props.type;

  return <span class={getClass()}>{getText()}</span>;
};

interface EmptyStateProps {
  message?: string;
}

export const EmptyState: Component<EmptyStateProps> = (props) => {
  return (
    <div class="empty-state">
      <div class="empty-state-icon">📭</div>
      <p>{props.message || '暂无数据'}</p>
    </div>
  );
};

interface LoadingProps {
  size?: number;
}

export const Loading: Component<LoadingProps> = (props) => {
  return (
    <div class="loading">
      <div class="spinner" style={props.size ? `width: ${props.size}px; height: ${props.size}px;` : ''} />
    </div>
  );
};
