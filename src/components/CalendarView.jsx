import React, { useState } from 'react';

export default function CalendarView({ expenses, onSelectExpense }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  
  // Format target date as ISO (YYYY-MM-DD) for lookup
  const formatDateISO = (year, month, day) => {
    const mm = String(month + 1).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    return `${year}-${mm}-${dd}`;
  };

  const today = new Date();
  const todayISO = formatDateISO(today.getFullYear(), today.getMonth(), today.getDate());
  
  // Selected Date defaults to today's date
  const [selectedDateISO, setSelectedDateISO] = useState(todayISO);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  // Calendar calculations
  const firstDayOfWeek = new Date(year, month, 1).getDay(); // 0 (Sun) to 6 (Sat)
  const totalDaysInMonth = new Date(year, month + 1, 0).getDate();
  
  // Navigate months
  const prevMonth = () => {
    const newMonth = new Date(year, month - 1, 1);
    setCurrentMonth(newMonth);
    
    // Auto-select today if we navigated back to today's month/year, otherwise 1st of the month
    const today = new Date();
    if (newMonth.getFullYear() === today.getFullYear() && newMonth.getMonth() === today.getMonth()) {
      setSelectedDateISO(todayISO);
    } else {
      setSelectedDateISO(formatDateISO(newMonth.getFullYear(), newMonth.getMonth(), 1));
    }
  };

  const nextMonth = () => {
    const newMonth = new Date(year, month + 1, 1);
    setCurrentMonth(newMonth);
    
    // Auto-select today if we navigated back to today's month/year, otherwise 1st of the month
    const today = new Date();
    if (newMonth.getFullYear() === today.getFullYear() && newMonth.getMonth() === today.getMonth()) {
      setSelectedDateISO(todayISO);
    } else {
      setSelectedDateISO(formatDateISO(newMonth.getFullYear(), newMonth.getMonth(), 1));
    }
  };

  // Group expenses by date for easy lookup in active month
  const dailyExpensesMap = {};
  expenses.forEach(exp => {
    if (!dailyExpensesMap[exp.date]) {
      dailyExpensesMap[exp.date] = [];
    }
    dailyExpensesMap[exp.date].push(exp);
  });

  // Calculate month name
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const monthName = monthNames[month];

  // Calendar cells generation
  const dayCells = [];
  
  // Empty cells for alignment
  for (let i = 0; i < firstDayOfWeek; i++) {
    dayCells.push(<div key={`empty-${i}`} className="calendar-day-cell empty"></div>);
  }

  // Actual day cells
  for (let day = 1; day <= totalDaysInMonth; day++) {
    const dateISO = formatDateISO(year, month, day);
    const dayExpenses = dailyExpensesMap[dateISO] || [];
    const dayTotal = dayExpenses.reduce((sum, e) => sum + e.amount, 0);
    const isToday = dateISO === todayISO;
    const isSelected = dateISO === selectedDateISO;

    dayCells.push(
      <div
        key={`day-${day}`}
        className={`calendar-day-cell ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}`}
        onClick={() => setSelectedDateISO(dateISO)}
      >
        <span style={{ fontSize: '11px', fontWeight: 'bold' }}>{day}</span>
        {dayTotal > 0 && (
          <span className="calendar-day-spend">
            ₹{dayTotal < 1000 ? dayTotal : `${Math.round(dayTotal/1000)}k`}
          </span>
        )}
      </div>
    );
  }

  // Selected date details
  const selectedDateExpenses = dailyExpensesMap[selectedDateISO] || [];
  const selectedDateTotal = selectedDateExpenses.reduce((sum, e) => sum + e.amount, 0);
  
  // Format human-readable selected date
  const formatSelectedDateHuman = () => {
    const [y, m, d] = selectedDateISO.split('-');
    const dateObj = new Date(parseInt(y), parseInt(m) - 1, parseInt(d));
    return dateObj.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  return (
    <div className="screen-content">
      {/* Calendar Header with Navigation */}
      <div className="calendar-header">
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: '11px', color: 'var(--md-sys-color-outline)', fontWeight: '500' }}>
            CALENDAR VIEW
          </span>
          <span className="calendar-month-title">
            {monthName} {year}
          </span>
        </div>
        <div className="calendar-nav-row">
          <button className="icon-btn" onClick={prevMonth}>
            <span className="material-symbols-outlined">chevron_left</span>
          </button>
          <button className="icon-btn" onClick={nextMonth}>
            <span className="material-symbols-outlined">chevron_right</span>
          </button>
        </div>
      </div>

      {/* Weekday headers */}
      <div className="calendar-weekdays">
        <span>Sun</span>
        <span>Mon</span>
        <span>Tue</span>
        <span>Wed</span>
        <span>Thu</span>
        <span>Fri</span>
        <span>Sat</span>
      </div>

      {/* Month grid */}
      <div className="calendar-grid">
        {dayCells}
      </div>

      {/* Expenses for selected date */}
      <div>
        <div className="calendar-daily-detail-header">
          <span>{formatSelectedDateHuman()}</span>
          {selectedDateTotal > 0 && (
            <span style={{ color: 'var(--md-sys-color-primary)', fontWeight: 'bold' }}>
              Total: ₹{selectedDateTotal.toLocaleString('en-IN')}
            </span>
          )}
        </div>

        {selectedDateExpenses.length === 0 ? (
          <div className="empty-state" style={{ padding: '24px 0' }}>
            <span className="material-symbols-outlined empty-state-icon" style={{ fontSize: '32px' }}>
              event_busy
            </span>
            <h3>No expenses on this day</h3>
            <p>Select another date or add an expense to get started.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '12px' }}>
            {selectedDateExpenses.map(exp => (
              <div
                key={exp.id}
                className="timeline-card"
                style={{ cursor: 'pointer' }}
                onClick={() => onSelectExpense(exp)}
              >
                <div className="timeline-details">
                  <div className="timeline-category-icon">
                    {exp.category.split(' ')[0]}
                  </div>
                  <div className="timeline-info">
                    <span className="timeline-title">{exp.title}</span>
                    <span style={{ fontSize: '11px', color: 'var(--md-sys-color-outline)' }}>
                      {exp.time} {exp.notes ? `• ${exp.notes}` : ''}
                    </span>
                  </div>
                </div>
                <div className="timeline-amount" style={{ fontWeight: 'bold' }}>
                  ₹{exp.amount.toLocaleString('en-IN')}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
