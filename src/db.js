import Dexie from 'dexie';

// Initialize the Database
export const db = new Dexie('ExpenseTrackerDatabase');

// Define Schema
// We index columns we'll query on: date, category, title (for search)
db.version(1).stores({
  expenses: '++id, title, amount, category, date, time, createdAt'
});

// Seed some beautiful mock data if the database is empty
export async function seedMockDataIfEmpty(force = false) {
  if (!force) {
    const count = await db.expenses.count();
    if (count > 0) return;
  }

  const today = new Date();
  
  const formatDate = (daysOffset) => {
    const d = new Date();
    d.setDate(today.getDate() - daysOffset);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const mockExpenses = [
    // Today
    {
      title: 'Tea & Samosa',
      amount: 40,
      category: '☕ Tea/Coffee',
      notes: 'Quick snack with team',
      date: formatDate(0),
      time: '09:30',
      createdAt: new Date(formatDate(0) + 'T09:30:00').getTime()
    },
    {
      title: 'Chicken Biryani',
      amount: 220,
      category: '🍔 Food',
      notes: 'Lunch at Paradise Biryani',
      date: formatDate(0),
      time: '13:15',
      createdAt: new Date(formatDate(0) + 'T13:15:00').getTime()
    },
    {
      title: 'Auto Ride',
      amount: 80,
      category: '🚗 Travel',
      notes: 'Commute to office',
      date: formatDate(0),
      time: '18:30',
      createdAt: new Date(formatDate(0) + 'T18:30:00').getTime()
    },
    // Yesterday
    {
      title: 'Weekly Groceries',
      amount: 1250,
      category: '🛒 Shopping',
      notes: 'Vegetables, milk and daily needs',
      date: formatDate(1),
      time: '11:00',
      createdAt: new Date(formatDate(1) + 'T11:00:00').getTime()
    },
    {
      title: 'Filter Coffee',
      amount: 30,
      category: '☕ Tea/Coffee',
      notes: 'Aromas Cafe',
      date: formatDate(1),
      time: '16:45',
      createdAt: new Date(formatDate(1) + 'T16:45:00').getTime()
    },
    {
      title: 'Cinema Ticket',
      amount: 250,
      category: '🎬 Entertainment',
      notes: 'Marvel Movie with friends',
      date: formatDate(1),
      time: '20:15',
      createdAt: new Date(formatDate(1) + 'T20:15:00').getTime()
    },
    // 2 Days ago
    {
      title: 'Broadband Recharge',
      amount: 799,
      category: '📱 Recharge',
      notes: 'Airtel Fiber monthly bill',
      date: formatDate(2),
      time: '10:00',
      createdAt: new Date(formatDate(2) + 'T10:00:00').getTime()
    },
    {
      title: 'Cough Syrup',
      amount: 145,
      category: '💊 Medical',
      notes: 'Apollo Pharmacy',
      date: formatDate(2),
      time: '14:20',
      createdAt: new Date(formatDate(2) + 'T14:20:00').getTime()
    },
    // 3 Days ago
    {
      title: 'Uber Outstation',
      amount: 450,
      category: '🚗 Travel',
      notes: 'Visit to relative',
      date: formatDate(3),
      time: '08:00',
      createdAt: new Date(formatDate(3) + 'T08:00:00').getTime()
    },
    {
      title: 'Dinner Buffet',
      amount: 900,
      category: '🍔 Food',
      notes: 'Barbeque Nation',
      date: formatDate(3),
      time: '21:00',
      createdAt: new Date(formatDate(3) + 'T21:00:00').getTime()
    },
    // 4 Days ago
    {
      title: 'Notebooks',
      amount: 350,
      category: '📚 Education',
      notes: 'Bought reference materials',
      date: formatDate(4),
      time: '12:00',
      createdAt: new Date(formatDate(4) + 'T12:00:00').getTime()
    },
    {
      title: 'Tea & Biscuits',
      amount: 25,
      category: '☕ Tea/Coffee',
      notes: 'Tapri',
      date: formatDate(4),
      time: '17:30',
      createdAt: new Date(formatDate(4) + 'T17:30:00').getTime()
    },
    // 5 Days ago
    {
      title: 'New Desk Lamp',
      amount: 650,
      category: '🏠 Home',
      notes: 'Study desk decoration',
      date: formatDate(5),
      time: '15:00',
      createdAt: new Date(formatDate(5) + 'T15:00:00').getTime()
    }
  ];

  await db.expenses.bulkAdd(mockExpenses);
}

// Database Helpers
export const dbHelpers = {
  // Add a new expense
  async addExpense({ title, amount, category, notes, date, time }) {
    const expense = {
      title: title.trim(),
      amount: parseFloat(amount),
      category,
      notes: (notes || '').trim(),
      date, // YYYY-MM-DD
      time, // HH:MM
      createdAt: new Date(`${date}T${time}:00`).getTime() || Date.now()
    };
    return await db.expenses.add(expense);
  },

  // Get all expenses ordered by date and time descending
  async getAllExpenses() {
    const list = await db.expenses.toArray();
    return list.sort((a, b) => b.createdAt - a.createdAt);
  },

  // Update an existing expense
  async updateExpense(id, updatedFields) {
    const cleanFields = { ...updatedFields };
    if (cleanFields.amount) cleanFields.amount = parseFloat(cleanFields.amount);
    if (cleanFields.title) cleanFields.title = cleanFields.title.trim();
    if (cleanFields.notes !== undefined) cleanFields.notes = cleanFields.notes.trim();
    if (cleanFields.date && cleanFields.time) {
      cleanFields.createdAt = new Date(`${cleanFields.date}T${cleanFields.time}:00`).getTime();
    }
    return await db.expenses.update(id, cleanFields);
  },

  // Delete an expense
  async deleteExpense(id) {
    return await db.expenses.delete(id);
  },

  // Search expenses by query, and option to filter by category or month
  async queryExpenses({ searchQuery, categoryFilter, monthFilter }) {
    let collection = db.expenses;
    let results = [];

    // Dexie filter
    if (monthFilter) {
      // monthFilter is in YYYY-MM format
      results = await collection.where('date').startsWith(monthFilter).toArray();
    } else {
      results = await collection.toArray();
    }

    // Apply category filter in JS (or through Dexie)
    if (categoryFilter && categoryFilter !== 'All') {
      results = results.filter(exp => exp.category === categoryFilter);
    }

    // Apply text search filter in JS
    if (searchQuery) {
      const q = searchQuery.toLowerCase().trim();
      results = results.filter(exp => 
        exp.title.toLowerCase().includes(q) || 
        exp.notes.toLowerCase().includes(q)
      );
    }

    // Sort descending by date/time
    return results.sort((a, b) => b.createdAt - a.createdAt);
  },

  // Get raw JSON backup of all expenses
  async getBackupJson() {
    const expenses = await db.expenses.toArray();
    return JSON.stringify(expenses, null, 2);
  },

  // Restore expenses from JSON backup
  async restoreBackupJson(jsonString) {
    try {
      const data = JSON.parse(jsonString);
      if (!Array.isArray(data)) {
        throw new Error('Backup data is not a valid list of expenses.');
      }
      
      // Simple validation of properties
      const validExpenses = [];
      for (const item of data) {
        if (!item.title || isNaN(parseFloat(item.amount)) || !item.category || !item.date || !item.time) {
          console.warn('Skipping invalid item in backup restore:', item);
          continue;
        }
        validExpenses.push({
          title: item.title,
          amount: parseFloat(item.amount),
          category: item.category,
          notes: item.notes || '',
          date: item.date,
          time: item.time,
          createdAt: item.createdAt || new Date(`${item.date}T${item.time}:00`).getTime() || Date.now()
        });
      }

      if (validExpenses.length === 0) {
        throw new Error('No valid expenses found in the backup file.');
      }

      // Clear existing records first, then batch add
      await db.expenses.clear();
      await db.expenses.bulkAdd(validExpenses);
      return true;
    } catch (err) {
      console.error('Failed to restore backup:', err);
      throw err;
    }
  },

  // Clear all data
  async clearAll() {
    return await db.expenses.clear();
  }
};
