import React, { useState } from 'react';
import { CATEGORIES } from '../constants';

export default function Dashboard({ 
  expenses, 
  onAddExpense, 
  onSelectExpense, 
  onShowToast 
}) {
  const [amount, setAmount] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(CATEGORIES[0]);
  const [title, setTitle] = useState('');

  // Date styling
  const today = new Date();
  const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
  const todayStrStr = today.toLocaleDateString('en-IN', options);

  // Get current YYYY-MM-DD
  const getTodayISO = () => {
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const todayISO = getTodayISO();
  const currentMonthISO = todayISO.substring(0, 7); // YYYY-MM

  // Filter today's expenses
  const todayExpenses = expenses
    .filter(exp => exp.date === todayISO)
    .sort((a, b) => {
      // Sort chronologically (earliest first for timeline)
      return a.time.localeCompare(b.time);
    });

  // Calculate metrics
  const todayTotal = todayExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  
  const thisMonthTotal = expenses
    .filter(exp => exp.date.startsWith(currentMonthISO))
    .reduce((sum, exp) => sum + exp.amount, 0);

  const overallTotal = expenses.reduce((sum, exp) => sum + exp.amount, 0);

  // Quick add save handler
  const handleQuickAdd = async (e) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) {
      onShowToast('Please enter a valid amount');
      return;
    }
    if (!title.trim()) {
      onShowToast('Please enter an expense title');
      return;
    }

    const now = new Date();
    const HH = String(now.getHours()).padStart(2, '0');
    const MM = String(now.getMinutes()).padStart(2, '0');
    const currentTime = `${HH}:${MM}`;

    try {
      await onAddExpense({
        title: title.trim(),
        amount: parseFloat(amount),
        category: selectedCategory,
        notes: '',
        date: todayISO,
        time: currentTime
      });

      // Clear inputs
      setAmount('');
      setTitle('');
      setSelectedCategory(CATEGORIES[0]);
      onShowToast('Expense added successfully!');
    } catch (err) {
      console.error(err);
      onShowToast('Failed to add expense');
    }
  };

  // Convert time to 12 hour AM/PM format
  const formatTime12h = (timeStr) => {
    if (!timeStr) return '';
    const [h, m] = timeStr.split(':');
    let hour = parseInt(h);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    hour = hour % 12;
    hour = hour ? hour : 12; // the hour '0' should be '12'
    return `${hour}:${m} ${ampm}`;
  };

  return (
    <div className="screen-content">
      {/* Date display */}
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <span style={{ fontSize: '12px', color: 'var(--md-sys-color-outline)', fontWeight: '500' }}>
          TODAY'S OVERVIEW
        </span>
        <span style={{ fontSize: '18px', fontWeight: '700', color: 'var(--md-sys-color-on-background)' }}>
          {todayStrStr}
        </span>
      </div>

      {/* Primary Metrics Card */}
      <div className="metric-card">
        <span className="metric-card-label">Total Spent Today</span>
        <span className="metric-card-value">₹{todayTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
        
        <div className="metric-substats">
          <div className="substat-item">
            <span className="substat-label">This Month</span>
            <span className="substat-val">₹{thisMonthTotal.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
          </div>
          <div className="substat-item" style={{ alignItems: 'flex-end' }}>
            <span className="substat-label">Overall Spent</span>
            <span className="substat-val">₹{overallTotal.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
          </div>
        </div>
      </div>

      {/* Home Screen Quick Add */}
      <div className="quick-add-container">
        <div className="quick-add-title">
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>bolt</span>
          Quick Add Expense
        </div>
        
        <form onSubmit={handleQuickAdd} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div className="quick-add-row">
            <div className="quick-add-input-wrapper" style={{ flex: 1 }}>
              <span className="quick-add-input-symbol">₹</span>
              <input
                type="number"
                inputMode="decimal"
                placeholder="0.00"
                className="quick-add-input quick-amount-input"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            
            <input
              type="text"
              placeholder="What did you buy?"
              className="quick-add-input"
              style={{ flex: 2 }}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          {/* Horizontal Scrolling Chips */}
          <div className="category-chips-row">
            {CATEGORIES.map((cat) => (
              <div
                key={cat}
                className={`chip ${selectedCategory === cat ? 'selected' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </div>
            ))}
          </div>

          <button type="submit" className="quick-add-btn">
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>add</span>
            Save Expense
          </button>
        </form>
      </div>

      {/* Today's Spending Timeline */}
      <div>
        <div className="section-header">
          <span className="section-title">Today's Timeline</span>
          <span style={{ fontSize: '12px', color: 'var(--md-sys-color-outline)' }}>
            {todayExpenses.length} {todayExpenses.length === 1 ? 'item' : 'items'}
          </span>
        </div>

        {todayExpenses.length === 0 ? (
          <div className="empty-state">
            <span className="material-symbols-outlined empty-state-icon">receipt_long</span>
            <h3>No spending today yet</h3>
            <p>Use the Quick Add above or the add button to log your first expense of the day.</p>
          </div>
        ) : (
          <div className="timeline-container" style={{ marginTop: '14px' }}>
            <div className="timeline-line"></div>
            {todayExpenses.map((exp) => (
              <div 
                key={exp.id} 
                className="timeline-item"
                onClick={() => onSelectExpense(exp)}
              >
                <div className="timeline-dot"></div>
                <div className="timeline-time">
                  {formatTime12h(exp.time)}
                </div>
                <div className="timeline-card">
                  <div className="timeline-details">
                    <div className="timeline-category-icon">
                      {exp.category.split(' ')[0]}
                    </div>
                    <div className="timeline-info">
                      <span className="timeline-title">{exp.title}</span>
                      {exp.notes && <span className="timeline-notes">{exp.notes}</span>}
                    </div>
                  </div>
                  <div className="timeline-amount">
                    ₹{exp.amount.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
