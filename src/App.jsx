import React, { useState, useEffect } from 'react';
import { dbHelpers, seedMockDataIfEmpty } from './db';
import Dashboard from './components/Dashboard';
import CalendarView from './components/CalendarView';
import HistoryView from './components/HistoryView';
import MonthlySummary from './components/MonthlySummary';
import AddExpenseForm from './components/AddExpenseForm';
import ExpenseDetailsSheet from './components/ExpenseDetailsSheet';
import ConfirmationDialog from './components/ConfirmationDialog';
import SettingsSheet from './components/SettingsSheet';
import { useRegisterSW } from 'virtual:pwa-register/react';

export default function App() {
  // PWA Service Worker Hook
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW({
    onRegistered(r) {
      console.log('PWA Service Worker registered:', r);
    },
    onRegisterError(error) {
      console.error('PWA registration error:', error);
    }
  });

  // Navigation Screen State ('dashboard', 'calendar', 'history', 'summary')
  const [currentScreen, setCurrentScreen] = useState('dashboard');
  
  // Expenses Database State
  const [expenses, setExpenses] = useState([]);
  
  // Theme State
  const [darkTheme, setDarkTheme] = useState(() => {
    const saved = localStorage.getItem('rupee-ledger-theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  // Bottom Sheets Active States
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  // Selected items for sheets
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [editingExpense, setEditingExpense] = useState(null);

  // Confirmation Dialog State
  const [dialogState, setDialogState] = useState({
    active: false,
    title: '',
    message: '',
    confirmLabel: 'Confirm',
    cancelLabel: 'Cancel',
    isDestructive: false,
    onConfirm: () => {}
  });

  // Toast Notification State
  const [toast, setToast] = useState({ active: false, message: '' });
  const toastTimeout = React.useRef(null);

  // Initial database load
  useEffect(() => {
    const initializeDb = async () => {
      // One-time clear to remove pre-existing mock data
      const cleared = localStorage.getItem('rupee-ledger-mock-cleared-v2');
      if (!cleared) {
        await dbHelpers.clearAll();
        localStorage.setItem('rupee-ledger-mock-cleared-v2', 'true');
      }
      await fetchExpenses();
    };
    initializeDb();
  }, []);

  // Update HTML body theme class
  useEffect(() => {
    const body = document.body;
    if (darkTheme) {
      body.classList.add('dark-theme');
    } else {
      body.classList.remove('dark-theme');
    }
    localStorage.setItem('rupee-ledger-theme', darkTheme ? 'dark' : 'light');
  }, [darkTheme]);

  // Load expenses helper
  const fetchExpenses = async () => {
    const data = await dbHelpers.getAllExpenses();
    setExpenses(data);
  };

  // Toast helper
  const showToast = (message) => {
    if (toastTimeout.current) clearTimeout(toastTimeout.current);
    setToast({ active: true, message });
    toastTimeout.current = setTimeout(() => {
      setToast({ active: false, message: '' });
    }, 2800);
  };

  // Save expense trigger
  const handleSaveExpense = async (payload) => {
    try {
      if (payload.id) {
        // Update existing
        await dbHelpers.updateExpense(payload.id, payload);
        showToast('Expense updated successfully!');
      } else {
        // Add new
        await dbHelpers.addExpense(payload);
        // Jump back to dashboard to see new timeline instantly
        setCurrentScreen('dashboard');
        showToast('Expense logged successfully!');
      }
      await fetchExpenses();
    } catch (err) {
      console.error(err);
      showToast('Failed to save expense');
    }
  };

  // Delete expense confirmation trigger
  const handleDeleteTrigger = (expense) => {
    setIsDetailsOpen(false);
    setDialogState({
      active: true,
      title: 'Delete Expense?',
      message: `Are you sure you want to delete "${expense.title}" of ₹${expense.amount}? This cannot be undone.`,
      confirmLabel: 'Delete',
      cancelLabel: 'Cancel',
      isDestructive: true,
      onConfirm: async () => {
        try {
          await dbHelpers.deleteExpense(expense.id);
          await fetchExpenses();
          setDialogState(prev => ({ ...prev, active: false }));
          showToast('Expense deleted successfully.');
        } catch (err) {
          console.error(err);
          showToast('Failed to delete expense.');
        }
      }
    });
  };

  // Edit triggers from sheets or list
  const handleEditTrigger = (expense) => {
    setEditingExpense(expense);
    setIsDetailsOpen(false);
    setIsFormOpen(true);
  };

  // Settings: Load Demo Data Trigger
  const handleLoadDemoData = () => {
    setDialogState({
      active: true,
      title: 'Load Demo Data?',
      message: 'This will re-populate the database with sample entries for testing. Your current records will not be deleted but duplicate values may load.',
      confirmLabel: 'Load',
      cancelLabel: 'Cancel',
      isDestructive: false,
      onConfirm: async () => {
        await seedMockDataIfEmpty(true);
        await fetchExpenses();
        setDialogState(prev => ({ ...prev, active: false }));
        showToast('Sample expenses loaded.');
      }
    });
  };

  // Settings: Wiping Database Trigger
  const handleClearDatabase = () => {
    setDialogState({
      active: true,
      title: 'Wipe Database?',
      message: 'WARNING: This will permanently delete ALL expenses in your history ledger. This is irreversible.',
      confirmLabel: 'Wipe',
      cancelLabel: 'Cancel',
      isDestructive: true,
      onConfirm: async () => {
        await dbHelpers.clearAll();
        await fetchExpenses();
        setDialogState(prev => ({ ...prev, active: false }));
        showToast('All database records cleared.');
      }
    });
  };

  // Settings: Import JSON Restore
  const handleRestoreBackup = async (jsonString) => {
    try {
      await dbHelpers.restoreBackupJson(jsonString);
      await fetchExpenses();
      showToast('Data restored successfully!');
      setCurrentScreen('dashboard');
    } catch (err) {
      showToast('Failed to parse backup file');
      throw err;
    }
  };

  // Select expense for detail card sheet
  const handleSelectExpense = (expense) => {
    setSelectedExpense(expense);
    setIsDetailsOpen(true);
  };

  // Screen selection routing
  const renderScreen = () => {
    switch (currentScreen) {
      case 'dashboard':
        return (
          <Dashboard
            expenses={expenses}
            onAddExpense={handleSaveExpense}
            onSelectExpense={handleSelectExpense}
            onShowToast={showToast}
          />
        );
      case 'calendar':
        return (
          <CalendarView
            expenses={expenses}
            onSelectExpense={handleSelectExpense}
          />
        );
      case 'history':
        return (
          <HistoryView
            expenses={expenses}
            onSelectExpense={handleSelectExpense}
            onEditExpense={handleEditTrigger}
            onDeleteExpense={handleDeleteTrigger}
          />
        );
      case 'summary':
        return <MonthlySummary expenses={expenses} />;
      default:
        return null;
    }
  };

  return (
    <div className="app-container">
      {/* Top Application Bar */}
      <header className="app-header">
        <div className="app-title-group">
          <h1>Rupee Ledger</h1>
          <span className="app-subtitle">Personal Expense Assistant</span>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={() => setIsSettingsOpen(true)}>
            <span className="material-symbols-outlined">settings</span>
          </button>
        </div>
      </header>

      {/* Primary Scrollable Screen Content */}
      {renderScreen()}

      {/* Floating Action Button (FAB) for quick add */}
      <button 
        className="fab" 
        onClick={() => {
          setEditingExpense(null);
          setIsFormOpen(true);
        }}
      >
        <span className="material-symbols-outlined" style={{ fontSize: '28px' }}>add</span>
      </button>

      {/* Bottom Navigation Drawer */}
      <nav className="bottom-nav">
        <button
          className={`nav-item ${currentScreen === 'dashboard' ? 'active' : ''}`}
          onClick={() => setCurrentScreen('dashboard')}
        >
          <div className="nav-icon-container">
            <span className="material-symbols-outlined">dashboard</span>
          </div>
          <span className="label">Dashboard</span>
        </button>

        <button
          className={`nav-item ${currentScreen === 'calendar' ? 'active' : ''}`}
          onClick={() => setCurrentScreen('calendar')}
        >
          <div className="nav-icon-container">
            <span className="material-symbols-outlined">calendar_month</span>
          </div>
          <span className="label">Calendar</span>
        </button>

        <button
          className={`nav-item ${currentScreen === 'history' ? 'active' : ''}`}
          onClick={() => setCurrentScreen('history')}
        >
          <div className="nav-icon-container">
            <span className="material-symbols-outlined">history</span>
          </div>
          <span className="label">History</span>
        </button>

        <button
          className={`nav-item ${currentScreen === 'summary' ? 'active' : ''}`}
          onClick={() => setCurrentScreen('summary')}
        >
          <div className="nav-icon-container">
            <span className="material-symbols-outlined">analytics</span>
          </div>
          <span className="label">Summary</span>
        </button>
      </nav>

      {/* Add / Edit Form Bottom Sheet Overlay */}
      <AddExpenseForm
        active={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingExpense(null);
        }}
        onSave={handleSaveExpense}
        editExpense={editingExpense}
      />

      {/* Details View Bottom Sheet Overlay */}
      <ExpenseDetailsSheet
        active={isDetailsOpen}
        onClose={() => {
          setIsDetailsOpen(false);
          setSelectedExpense(null);
        }}
        expense={selectedExpense}
        onEditTrigger={handleEditTrigger}
        onDeleteTrigger={handleDeleteTrigger}
      />

      {/* Settings Bottom Sheet Overlay */}
      <SettingsSheet
        active={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        expenses={expenses}
        darkTheme={darkTheme}
        onToggleTheme={() => setDarkTheme(!darkTheme)}
        onRestoreBackup={handleRestoreBackup}
        onClearDatabase={handleClearDatabase}
        onLoadDemoData={handleLoadDemoData}
        onShowToast={showToast}
      />

      {/* Alert Confirmation Dialog Portal */}
      <ConfirmationDialog
        active={dialogState.active}
        title={dialogState.title}
        message={dialogState.message}
        confirmLabel={dialogState.confirmLabel}
        cancelLabel={dialogState.cancelLabel}
        isDestructive={dialogState.isDestructive}
        onConfirm={dialogState.onConfirm}
        onCancel={() => setDialogState(prev => ({ ...prev, active: false }))}
      />

      {/* Toast Notification HUD */}
      <div className={`toast-container ${toast.active ? 'active' : ''}`}>
        {toast.message}
      </div>

      {/* PWA Update / Offline Toast Prompt */}
      <div className={`pwa-reload-prompt ${(needRefresh || offlineReady) ? 'active' : ''}`}>
        <div className="pwa-reload-prompt-message">
          {needRefresh 
            ? 'New version available! Reload to apply the latest changes.' 
            : 'App is ready to run offline.'}
        </div>
        <div className="pwa-reload-prompt-buttons">
          {needRefresh && (
            <button className="pwa-btn" onClick={() => updateServiceWorker(true)}>
              Update
            </button>
          )}
          <button 
            className="pwa-btn-secondary" 
            onClick={() => {
              setNeedRefresh(false);
              setOfflineReady(false);
            }}
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}
