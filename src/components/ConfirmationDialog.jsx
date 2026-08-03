import React from 'react';

export default function ConfirmationDialog({
  active,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
  isDestructive = false
}) {
  return (
    <div className={`dialog-overlay ${active ? 'active' : ''}`} onClick={onCancel}>
      <div className="dialog-card" onClick={(e) => e.stopPropagation()}>
        <div className="dialog-title">{title}</div>
        <div className="dialog-text">{message}</div>
        
        <div className="dialog-actions">
          <button className="dialog-btn" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button 
            className="dialog-btn" 
            style={{ 
              color: isDestructive ? 'var(--md-sys-color-error)' : 'var(--md-sys-color-primary)',
              fontWeight: 'bold'
            }}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
