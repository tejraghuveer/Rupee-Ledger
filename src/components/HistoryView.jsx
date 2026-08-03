import React, { useState, useRef } from 'react';
import { CATEGORIES } from '../constants';

// Swipeable List Item Component
function SwipeableListItem({ item, onEdit, onDelete, onClick }) {
  const [translateX, setTranslateX] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);
  const startX = useRef(0);
  const currentX = useRef(0);

  const threshold = 90; // swipe threshold in px

  const handleTouchStart = (e) => {
    startX.current = e.touches[0].clientX;
    setIsSwiping(true);
  };

  const handleTouchMove = (e) => {
    if (!isSwiping) return;
    currentX.current = e.touches[0].clientX;
    const diff = currentX.current - startX.current;
    
    // Limit maximum swipe distance to prevent overflow
    if (diff > 120) {
      setTranslateX(120);
    } else if (diff < -120) {
      setTranslateX(-120);
    } else {
      setTranslateX(diff);
    }
  };

  const handleTouchEnd = () => {
    setIsSwiping(false);
    if (translateX > threshold) {
      // Swipe Right -> Edit
      onEdit(item);
    } else if (translateX < -threshold) {
      // Swipe Left -> Delete
      onDelete(item);
    }
    // Snap back
    setTranslateX(0);
  };

  // Also support Mouse Events for testing on desktop
  const handleMouseDown = (e) => {
    startX.current = e.clientX;
    setIsSwiping(true);
    
    const handleMouseMove = (moveEvent) => {
      const diff = moveEvent.clientX - startX.current;
      if (diff > 120) setTranslateX(120);
      else if (diff < -120) setTranslateX(-120);
      else setTranslateX(diff);
    };

    const handleMouseUp = (upEvent) => {
      setIsSwiping(false);
      const diff = upEvent.clientX - startX.current;
      if (diff > threshold) {
        onEdit(item);
      } else if (diff < -threshold) {
        onDelete(item);
      }
      setTranslateX(0);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  // Background action elements depending on swipe direction
  const getBackgroundStyle = () => {
    if (translateX > 0) {
      return {
        backgroundColor: '#4caf50', // Green for edit
        justifyContent: 'flex-start'
      };
    } else {
      return {
        backgroundColor: 'var(--md-sys-color-error)', // Red for delete
        justifyContent: 'flex-end'
      };
    }
  };

  return (
    <div className="swipe-item-container">
      {/* Background Actions Layer */}
      <div className="swipe-background-actions" style={getBackgroundStyle()}>
        {translateX > 0 ? (
          <div className="swipe-action-left">
            <span className="material-symbols-outlined">edit</span>
            <span>Edit</span>
          </div>
        ) : (
          <div className="swipe-action-right">
            <span>Delete</span>
            <span className="material-symbols-outlined">delete</span>
          </div>
        )}
      </div>

      {/* Foreground List Item Content */}
      <div
        className="swipe-foreground"
        style={{
          transform: `translateX(${translateX}px)`,
          transition: isSwiping ? 'none' : 'transform 0.2s cubic-bezier(0.2, 0, 0, 1)'
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onClick={() => {
          if (Math.abs(translateX) < 10) {
            onClick(item);
          }
        }}
      >
        <div className="timeline-details">
          <div className="timeline-category-icon">
            {item.category.split(' ')[0]}
          </div>
          <div className="timeline-info">
            <span className="timeline-title">{item.title}</span>
            <span style={{ fontSize: '11px', color: 'var(--md-sys-color-outline)' }}>
              {formatTime12h(item.time)} {item.notes ? `• ${item.notes}` : ''}
            </span>
          </div>
        </div>
        <div className="timeline-amount" style={{ fontWeight: 'bold' }}>
          ₹{item.amount.toLocaleString('en-IN')}
        </div>
      </div>
    </div>
  );
}

// Convert 24h time to 12h AM/PM
const formatTime12h = (timeStr) => {
  if (!timeStr) return '';
  const [h, m] = timeStr.split(':');
  let hour = parseInt(h);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  hour = hour % 12;
  hour = hour ? hour : 12;
  return `${hour}:${m} ${ampm}`;
};

export default function HistoryView({
  expenses,
  onSelectExpense,
  onEditExpense,
  onDeleteExpense
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedMonth, setSelectedMonth] = useState('All');
  
  // Set of collapsed dates
  const [collapsedDates, setCollapsedDates] = useState(new Set());

  // Toggle collapse date
  const toggleCollapse = (dateStr) => {
    const newCollapsed = new Set(collapsedDates);
    if (newCollapsed.has(dateStr)) {
      newCollapsed.delete(dateStr);
    } else {
      newCollapsed.add(dateStr);
    }
    setCollapsedDates(newCollapsed);
  };

  // Extract unique months from expenses list for filter dropdown
  const uniqueMonths = Array.from(
    new Set(expenses.map(exp => exp.date.substring(0, 7)))
  ).sort((a, b) => b.localeCompare(a)); // sort desc

  // Format month name (e.g. 2026-08 -> August 2026)
  const formatMonthName = (yearMonthStr) => {
    if (!yearMonthStr) return '';
    const [year, month] = yearMonthStr.split('-');
    const dateObj = new Date(parseInt(year), parseInt(month) - 1, 1);
    return dateObj.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  };

  // Format date human readable (e.g., 2026-08-01 -> 1 August 2026)
  const formatHeaderDate = (dateStr) => {
    const [y, m, d] = dateStr.split('-');
    const dateObj = new Date(parseInt(y), parseInt(m) - 1, parseInt(d));
    
    // Check if yesterday or today
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
    
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);
    const yesterdayStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth()+1).padStart(2,'0')}-${String(yesterday.getDate()).padStart(2,'0')}`;

    if (dateStr === todayStr) {
      return 'Today • ' + dateObj.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
    } else if (dateStr === yesterdayStr) {
      return 'Yesterday • ' + dateObj.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
    }

    return dateObj.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
  };

  // Filter expenses based on search, category and month
  const filteredExpenses = expenses.filter(exp => {
    // Search filter
    const matchesSearch = searchQuery.trim() === '' || 
      exp.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      exp.notes.toLowerCase().includes(searchQuery.toLowerCase());

    // Category filter
    const matchesCategory = selectedCategory === 'All' || exp.category === selectedCategory;

    // Month filter
    const matchesMonth = selectedMonth === 'All' || exp.date.startsWith(selectedMonth);

    return matchesSearch && matchesCategory && matchesMonth;
  });

  // Group filtered expenses by date
  const groupedExpenses = {};
  filteredExpenses.forEach(exp => {
    if (!groupedExpenses[exp.date]) {
      groupedExpenses[exp.date] = {
        expenses: [],
        total: 0
      };
    }
    groupedExpenses[exp.date].expenses.push(exp);
    groupedExpenses[exp.date].total += exp.amount;
  });

  // Get sorted list of dates
  const sortedDates = Object.keys(groupedExpenses).sort((a, b) => b.localeCompare(a));

  return (
    <div className="screen-content">
      {/* Header Info */}
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <span style={{ fontSize: '11px', color: 'var(--md-sys-color-outline)', fontWeight: '500' }}>
          HISTORY LEDGER
        </span>
        <span style={{ fontSize: '18px', fontWeight: '700', color: 'var(--md-sys-color-on-background)' }}>
          All Expenses
        </span>
      </div>

      {/* Search and Month Filter Panel */}
      <div className="search-filter-card">
        <div className="search-input-wrapper">
          <span className="material-symbols-outlined search-icon">search</span>
          <input
            type="text"
            placeholder="Search by title or notes..."
            className="search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <span style={{ fontSize: '12px', fontWeight: '500', color: 'var(--md-sys-color-on-surface-variant)' }}>
            Filter Month:
          </span>
          <select
            className="month-picker-select"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            style={{ flex: 1 }}
          >
            <option value="All">All Months</option>
            {uniqueMonths.map(m => (
              <option key={m} value={m}>{formatMonthName(m)}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Category filter chips scrolling row */}
      <div className="category-chips-row" style={{ padding: '0 2px' }}>
        <div
          className={`chip ${selectedCategory === 'All' ? 'selected' : ''}`}
          onClick={() => setSelectedCategory('All')}
        >
          🏷️ All
        </div>
        {CATEGORIES.map(cat => (
          <div
            key={cat}
            className={`chip ${selectedCategory === cat ? 'selected' : ''}`}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </div>
        ))}
      </div>

      {/* Grouped Expenses List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
        {sortedDates.length === 0 ? (
          <div className="empty-state" style={{ marginTop: '40px' }}>
            <span className="material-symbols-outlined empty-state-icon">find_in_page</span>
            <h3>No expenses match criteria</h3>
            <p>Try clearing your filters or search query to find your entries.</p>
          </div>
        ) : (
          sortedDates.map(dateStr => {
            const group = groupedExpenses[dateStr];
            const isCollapsed = collapsedDates.has(dateStr);

            return (
              <div key={dateStr} style={{ display: 'flex', flexDirection: 'column' }}>
                {/* Collapsible Date Header */}
                <div 
                  className="history-date-header"
                  onClick={() => toggleCollapse(dateStr)}
                >
                  <div className="history-date-title">
                    <span 
                      className={`material-symbols-outlined history-date-arrow ${isCollapsed ? 'collapsed' : ''}`}
                    >
                      expand_more
                    </span>
                    <span>{formatHeaderDate(dateStr)}</span>
                  </div>
                  <span className="history-date-total">
                    ₹{group.total.toLocaleString('en-IN')}
                  </span>
                </div>

                {/* Collapsible content with animation helper */}
                {!isCollapsed && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', padding: '0 4px' }}>
                    {group.expenses.map(exp => (
                      <SwipeableListItem
                        key={exp.id}
                        item={exp}
                        onEdit={onEditExpense}
                        onDelete={onDeleteExpense}
                        onClick={onSelectExpense}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
