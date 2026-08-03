import React from 'react';

export default function ExpenseDetailsSheet({
  active,
  onClose,
  expense,
  onEditTrigger,
  onDeleteTrigger
}) {
  if (!expense) return null;

  // Format Time (12 hour format)
  const formatTime12h = (timeStr) => {
    if (!timeStr) return '';
    const [h, m] = timeStr.split(':');
    let hour = parseInt(h);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    hour = hour % 12;
    hour = hour ? hour : 12;
    return `${hour}:${m} ${ampm}`;
  };

  // Format Date human-readable
  const formatDateHuman = (dateStr) => {
    if (!dateStr) return '';
    const [y, m, d] = dateStr.split('-');
    const dateObj = new Date(parseInt(y), parseInt(m) - 1, parseInt(d));
    return dateObj.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  };

  return (
    <div className={`bottom-sheet-overlay ${active ? 'active' : ''}`} onClick={onClose}>
      <div className="bottom-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="bottom-sheet-handle"></div>

        <div className="bottom-sheet-title">
          <span>Expense Details</span>
          <button className="icon-btn" onClick={onClose}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Amount Big Display */}
        <div style={{
          textAlign: 'center',
          padding: '24px 0',
          backgroundColor: 'var(--md-sys-color-primary-container)',
          color: 'var(--md-sys-color-on-primary-container)',
          borderRadius: '20px',
          marginBottom: '20px'
        }}>
          <span style={{ fontSize: '13px', fontWeight: '500', opacity: 0.8, textTransform: 'uppercase', letterSpacing: '1px' }}>
            Amount spent
          </span>
          <h2 style={{ fontSize: '32px', fontWeight: '800', marginTop: '6px' }}>
            ₹{expense.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </h2>
        </div>

        {/* Detailed Fields List */}
        <div style={{ display: 'flex', flexDirection: 'column', marginBottom: '24px' }}>
          <div className="detail-row">
            <span className="detail-label">Title</span>
            <span className="detail-value">{expense.title}</span>
          </div>

          <div className="detail-row">
            <span className="detail-label">Category</span>
            <span className="detail-value">{expense.category}</span>
          </div>

          <div className="detail-row">
            <span className="detail-label">Date</span>
            <span className="detail-value">{formatDateHuman(expense.date)}</span>
          </div>

          <div className="detail-row">
            <span className="detail-label">Time</span>
            <span className="detail-value">{formatTime12h(expense.time)}</span>
          </div>

          <div className="detail-row" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '6px' }}>
            <span className="detail-label">Notes</span>
            <span 
              className="detail-value" 
              style={{ 
                textAlign: 'left', 
                maxWidth: '100%', 
                color: expense.notes ? 'var(--md-sys-color-on-surface)' : 'var(--md-sys-color-outline)',
                fontStyle: expense.notes ? 'normal' : 'italic'
              }}
            >
              {expense.notes || 'No description notes.'}
            </span>
          </div>
        </div>

        {/* Detail Actions */}
        <div className="form-actions">
          <button 
            className="btn btn-outline" 
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: 'var(--md-sys-color-error)', borderColor: 'var(--md-sys-color-error)' }}
            onClick={() => onDeleteTrigger(expense)}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>delete</span>
            Delete
          </button>
          
          <button 
            className="btn btn-primary"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            onClick={() => onEditTrigger(expense)}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>edit</span>
            Edit
          </button>
        </div>
      </div>
    </div>
  );
}
