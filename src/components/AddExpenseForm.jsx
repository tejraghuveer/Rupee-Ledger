import React, { useState, useEffect, useRef } from 'react';
import { CATEGORIES } from '../constants';

export default function AddExpenseForm({
  active,
  onClose,
  onSave,
  editExpense
}) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');

  const amountInputRef = useRef(null);

  useEffect(() => {
    if (active && !editExpense && amountInputRef.current) {
      amountInputRef.current.focus({ preventScroll: true });
    }
  }, [active, editExpense]);

  // Set default values or prefill edit values
  useEffect(() => {
    if (active) {
      if (editExpense) {
        setTitle(editExpense.title);
        setAmount(String(editExpense.amount));
        setCategory(editExpense.category);
        setNotes(editExpense.notes || '');
        setDate(editExpense.date);
        setTime(editExpense.time);
      } else {
        // New Expense Defaults
        setTitle('');
        setAmount('');
        setCategory(CATEGORIES[0]);
        setNotes('');
        
        // Auto-save date & time
        const now = new Date();
        const yyyy = now.getFullYear();
        const mm = String(now.getMonth() + 1).padStart(2, '0');
        const dd = String(now.getDate()).padStart(2, '0');
        const HH = String(now.getHours()).padStart(2, '0');
        const MM = String(now.getMinutes()).padStart(2, '0');
        
        setDate(`${yyyy}-${mm}-${dd}`);
        setTime(`${HH}:${MM}`);
      }
    }
  }, [active, editExpense]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) {
      alert('Please enter a valid amount');
      return;
    }
    if (!title.trim()) {
      alert('Please enter a title');
      return;
    }

    const payload = {
      title: title.trim(),
      amount: parseFloat(amount),
      category,
      notes: notes.trim(),
      date,
      time
    };

    if (editExpense) {
      payload.id = editExpense.id;
    }

    onSave(payload);
    onClose();
  };

  return (
    <div className={`bottom-sheet-overlay ${active ? 'active' : ''}`} onClick={onClose}>
      <div className="bottom-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="bottom-sheet-handle"></div>
        
        <div className="bottom-sheet-title">
          <span>{editExpense ? '✏️ Edit Expense' : '➕ Add Expense'}</span>
          <button className="icon-btn" onClick={onClose}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Amount Field */}
          <div className="form-group">
            <label className="form-label">Amount (₹) *</label>
            <div className="form-input-container">
              <span className="form-input-symbol">₹</span>
              <input
                type="number"
                inputMode="decimal"
                className="form-input form-input-amount"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                ref={amountInputRef}
              />
            </div>
          </div>

          {/* Title Field */}
          <div className="form-group">
            <label className="form-label">Expense Title *</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Lunch at Office, Uber Ride"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          {/* Category Selector Grid */}
          <div className="form-group">
            <label className="form-label">Category *</label>
            <div className="category-grid">
              {CATEGORIES.map((cat) => (
                <div
                  key={cat}
                  className={`category-grid-item ${category === cat ? 'selected' : ''}`}
                  onClick={() => setCategory(cat)}
                >
                  <span className="category-grid-item-emoji">{cat.split(' ')[0]}</span>
                  <span>{cat.split(' ').slice(1).join(' ')}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Date & Time (Automatic but editable) */}
          <div style={{ display: 'flex', gap: '12px', marginBottom: '18px' }}>
            <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
              <label className="form-label">Date</label>
              <input
                type="date"
                className="form-input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
            <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
              <label className="form-label">Time</label>
              <input
                type="time"
                className="form-input"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Notes (Optional) */}
          <div className="form-group">
            <label className="form-label">Optional Notes</label>
            <textarea
              className="form-input"
              placeholder="Add any extra details..."
              rows="3"
              style={{ resize: 'none', borderRadius: '14px' }}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          {/* Form Actions */}
          <div className="form-actions">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editExpense ? 'Update' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
