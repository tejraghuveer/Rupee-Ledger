import React, { useState } from 'react';

// Color map for categories
const CATEGORY_COLORS = {
  '🍔 Food': '#e65100',        // Deep orange
  '🚗 Travel': '#0288d1',      // Light blue
  '☕ Tea/Coffee': '#8d6e63',  // Warm brown
  '🛒 Shopping': '#d81b60',    // Bright pink
  '🎬 Entertainment': '#8e24aa',// Rich purple
  '🏠 Home': '#3949ab',        // Indigo
  '💊 Medical': '#d32f2f',     // Solid red
  '📚 Education': '#00acc1',   // Teal-cyan
  '📱 Recharge': '#00897b',   // Teal
  '💼 Work': '#43a047',        // Solid green
  '📦 Others': '#757575'       // Medium grey
};

const DEFAULT_COLOR = '#37474f';

export default function MonthlySummary({ expenses }) {
  const today = new Date();
  const currentMonthISO = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  
  const [selectedMonth, setSelectedMonth] = useState(currentMonthISO);

  // Extract unique months for dropdown
  const uniqueMonths = Array.from(
    new Set(expenses.map(exp => exp.date.substring(0, 7)))
  ).sort((a, b) => b.localeCompare(a));

  // If current month is not in the list (because no expenses yet), add it
  if (!uniqueMonths.includes(currentMonthISO)) {
    uniqueMonths.unshift(currentMonthISO);
  }

  // Filter expenses for selected month
  const monthExpenses = expenses.filter(exp => exp.date.startsWith(selectedMonth));

  // 1. Metric calculations
  const totalSpent = monthExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  const transactionCount = monthExpenses.length;

  // Highest spending day calculation
  const dailySpend = {};
  monthExpenses.forEach(exp => {
    dailySpend[exp.date] = (dailySpend[exp.date] || 0) + exp.amount;
  });

  let highestSpendingDay = 'N/A';
  let maxDailyAmount = 0;
  Object.keys(dailySpend).forEach(dateStr => {
    if (dailySpend[dateStr] > maxDailyAmount) {
      maxDailyAmount = dailySpend[dateStr];
      const [y, m, d] = dateStr.split('-');
      const dateObj = new Date(parseInt(y), parseInt(m) - 1, parseInt(d));
      highestSpendingDay = dateObj.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    }
  });

  // Average daily spending (total spent / days in selected month)
  const getDaysInMonth = (yearMonthStr) => {
    const [year, month] = yearMonthStr.split('-');
    return new Date(parseInt(year), parseInt(month), 0).getDate();
  };
  const daysInMonth = getDaysInMonth(selectedMonth);
  const averageDailySpend = transactionCount > 0 ? (totalSpent / daysInMonth) : 0;

  // 2. Category chart breakdown
  const categoryTotals = {};
  monthExpenses.forEach(exp => {
    categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
  });

  const categorySegments = Object.keys(categoryTotals).map(cat => ({
    name: cat,
    amount: categoryTotals[cat],
    percentage: totalSpent > 0 ? (categoryTotals[cat] / totalSpent) * 100 : 0,
    color: CATEGORY_COLORS[cat] || DEFAULT_COLOR
  })).sort((a, b) => b.amount - a.amount);

  // Donut chart parameters
  const radius = 50;
  const strokeWidth = 16;
  const circumference = 2 * Math.PI * radius; // 314.159
  let accumulatedPercent = 0;

  // 3. Daily bar chart calculations
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  // Group by day of month (1 to 28-31)
  const dailyAmounts = Array(daysInMonth).fill(0);
  monthExpenses.forEach(exp => {
    const day = parseInt(exp.date.split('-')[2]);
    dailyAmounts[day - 1] += exp.amount;
  });

  const maxDayAmount = Math.max(...dailyAmounts, 100); // at least 100 to avoid division by zero height
  const barChartHeight = 120;
  const barWidth = 14;
  const barGap = 8;
  const totalBarWidth = (barWidth + barGap) * daysInMonth + barGap;

  // Human month header formatting
  const formatMonthHeader = (yearMonthStr) => {
    const [y, m] = yearMonthStr.split('-');
    const d = new Date(parseInt(y), parseInt(m) - 1, 1);
    return d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  };

  return (
    <div className="screen-content">
      {/* Month select header */}
      <div className="calendar-header" style={{ marginBottom: '8px' }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: '11px', color: 'var(--md-sys-color-outline)', fontWeight: '500' }}>
            MONTHLY ANALYTICS
          </span>
          <span className="calendar-month-title">
            {formatMonthHeader(selectedMonth)}
          </span>
        </div>
        <select
          className="month-picker-select"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
        >
          {uniqueMonths.map(m => (
            <option key={m} value={m}>{formatMonthHeader(m)}</option>
          ))}
        </select>
      </div>

      {/* Summary Stat Grid */}
      <div className="summary-grid">
        <div className="summary-card">
          <span className="summary-card-label">Total Spent</span>
          <span className="summary-card-value" style={{ color: 'var(--md-sys-color-primary)' }}>
            ₹{totalSpent.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </span>
        </div>
        <div className="summary-card">
          <span className="summary-card-label">Transactions</span>
          <span className="summary-card-value">
            {transactionCount}
          </span>
        </div>
        <div className="summary-card">
          <span className="summary-card-label">Daily Average</span>
          <span className="summary-card-value">
            ₹{averageDailySpend.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </span>
        </div>
        <div className="summary-card">
          <span className="summary-card-label">Highest Day</span>
          <span className="summary-card-value" style={{ fontSize: '14px', marginTop: '8px' }}>
            {highestSpendingDay} {maxDailyAmount > 0 && `(₹${maxDailyAmount.toLocaleString('en-IN')})`}
          </span>
        </div>
      </div>

      {/* Donut Chart by Category */}
      <div className="chart-card">
        <span className="chart-title">Spending by Category</span>

        {totalSpent === 0 ? (
          <div className="empty-state" style={{ padding: '20px 0' }}>
            <span className="material-symbols-outlined empty-state-icon">pie_chart_off</span>
            <h3>No data to visualize</h3>
            <p>Add some expenses for this month to see the category breakdown.</p>
          </div>
        ) : (
          <div>
            <div className="svg-chart-container">
              {/* Donut chart SVG */}
              <svg width="150" height="150" viewBox="0 0 140 140">
                <g transform="rotate(-90 70 70)">
                  {/* Gray background track */}
                  <circle
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke="var(--md-sys-color-surface-variant)"
                    strokeWidth={strokeWidth}
                  />
                  {/* Segments */}
                  {categorySegments.map((segment) => {
                    const strokeLength = (segment.percentage / 100) * circumference;
                    const strokeOffset = circumference - ((accumulatedPercent / 100) * circumference);
                    accumulatedPercent += segment.percentage;

                    return (
                      <circle
                        key={segment.name}
                        className="pie-segment"
                        cx="70"
                        cy="70"
                        r={radius}
                        fill="none"
                        stroke={segment.color}
                        strokeWidth={strokeWidth}
                        strokeDasharray={`${strokeLength} ${circumference}`}
                        strokeDashoffset={strokeOffset}
                        strokeLinecap={segment.percentage > 2 ? 'round' : 'butt'}
                      />
                    );
                  })}
                </g>
                {/* Center text */}
                <circle cx="70" cy="70" r={radius - strokeWidth/2} fill="var(--md-sys-color-surface)" />
                <text
                  x="70"
                  y="68"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  style={{
                    fill: 'var(--md-sys-color-on-surface)',
                    fontSize: '11px',
                    fontWeight: '600'
                  }}
                >
                  Total Spent
                </text>
                <text
                  x="70"
                  y="82"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  style={{
                    fill: 'var(--md-sys-color-primary)',
                    fontSize: '13px',
                    fontWeight: 'bold'
                  }}
                >
                  ₹{totalSpent < 100000 ? totalSpent.toLocaleString('en-IN', { maximumFractionDigits: 0 }) : `${Math.round(totalSpent/1000)}k`}
                </text>
              </svg>
            </div>

            {/* Color Legend List */}
            <div className="chart-legend">
              {categorySegments.map(segment => (
                <div key={segment.name} className="legend-item">
                  <div className="legend-color" style={{ backgroundColor: segment.color }}></div>
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {segment.name}: <strong>{segment.percentage.toFixed(0)}%</strong> (₹{segment.amount})
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bar Chart by Day */}
      <div className="chart-card">
        <span className="chart-title">Daily Spending Trend</span>

        {totalSpent === 0 ? (
          <div className="empty-state" style={{ padding: '20px 0' }}>
            <span className="material-symbols-outlined empty-state-icon">bar_chart</span>
            <h3>No data to visualize</h3>
            <p>Add expenses across days to see your spending trend line.</p>
          </div>
        ) : (
          <div style={{ width: '100%', overflowX: 'auto', paddingBottom: '8px', scrollbarWidth: 'thin' }}>
            <div style={{ width: `${totalBarWidth}px`, height: `${barChartHeight + 24}px` }}>
              <svg width={totalBarWidth} height={barChartHeight + 24}>
                {/* Horizontal Guide lines */}
                <line x1="0" y1="0" x2={totalBarWidth} y2="0" stroke="var(--md-sys-color-outline-variant)" strokeDasharray="4" strokeWidth="0.5" />
                <line x1="0" y1={barChartHeight / 2} x2={totalBarWidth} y2={barChartHeight / 2} stroke="var(--md-sys-color-outline-variant)" strokeDasharray="4" strokeWidth="0.5" />
                <line x1="0" y1={barChartHeight} x2={totalBarWidth} y2={barChartHeight} stroke="var(--md-sys-color-outline-variant)" strokeWidth="1" />

                {/* Draw bars */}
                {days.map((day) => {
                  const val = dailyAmounts[day - 1];
                  const barHeight = val > 0 ? (val / maxDayAmount) * (barChartHeight - 10) : 2; // min height 2px if 0
                  const x = barGap + (day - 1) * (barWidth + barGap);
                  const y = barChartHeight - barHeight;

                  return (
                    <g key={day}>
                      {/* Bar rectangle */}
                      <rect
                        className="bar-rect"
                        x={x}
                        y={y}
                        width={barWidth}
                        height={barHeight}
                        rx="4"
                        fill={val > 0 ? 'var(--md-sys-color-primary)' : 'var(--md-sys-color-outline-variant)'}
                      />
                      
                      {/* Day label text */}
                      <text
                        x={x + barWidth / 2}
                        y={barChartHeight + 14}
                        textAnchor="middle"
                        style={{
                          fill: 'var(--md-sys-color-outline)',
                          fontSize: '9px',
                          fontWeight: val > 0 ? 'bold' : 'normal'
                        }}
                      >
                        {day}
                      </text>
                      
                      {/* Tooltip on top of bar if clicked/hovered */}
                      {val > 0 && (
                        <title>{`Day ${day}: ₹${val}`}</title>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
