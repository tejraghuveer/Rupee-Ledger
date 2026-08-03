import React, { useRef } from 'react';

export default function SettingsSheet({
  active,
  onClose,
  expenses,
  darkTheme,
  onToggleTheme,
  onRestoreBackup,
  onClearDatabase,
  onLoadDemoData,
  onShowToast
}) {
  const fileInputRef = useRef(null);

  // 1. Export CSV
  const handleExportCSV = () => {
    try {
      if (expenses.length === 0) {
        onShowToast('No expenses to export!');
        return;
      }

      const headers = ['ID', 'Title', 'Amount', 'Category', 'Notes', 'Date', 'Time', 'CreatedAt'];
      const rows = expenses.map(e => [
        e.id,
        `"${e.title.replace(/"/g, '""')}"`,
        e.amount,
        `"${e.category}"`,
        `"${(e.notes || '').replace(/"/g, '""')}"`,
        e.date,
        e.time,
        e.createdAt
      ]);

      const csvData = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
      const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `rupee_ledger_export_${new Date().toISOString().slice(0, 10)}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      onShowToast('CSV exported successfully!');
    } catch (err) {
      console.error(err);
      onShowToast('Failed to export CSV');
    }
  };

  // 2. Backup JSON
  const handleBackupJSON = () => {
    try {
      if (expenses.length === 0) {
        onShowToast('No expenses to backup!');
        return;
      }

      const jsonStr = JSON.stringify(expenses, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `rupee_ledger_backup_${new Date().toISOString().slice(0, 10)}.json`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      onShowToast('JSON backup downloaded!');
    } catch (err) {
      console.error(err);
      onShowToast('Failed to generate backup');
    }
  };

  // 3. Restore JSON file input trigger
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const jsonContent = event.target.result;
        await onRestoreBackup(jsonContent);
        onShowToast('Backup restored successfully!');
        onClose();
      } catch {
        onShowToast('Invalid backup file format');
      }
    };
    reader.readAsText(file);
    
    // Reset file input value so same file can be uploaded again if needed
    e.target.value = '';
  };

  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

  return (
    <div className={`bottom-sheet-overlay ${active ? 'active' : ''}`} onClick={onClose}>
      <div className="bottom-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="bottom-sheet-handle"></div>

        <div className="bottom-sheet-title">
          <span>⚙️ Settings & Utilities</span>
          <button className="icon-btn" onClick={onClose}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {/* Theme Option */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 4px', borderBottom: '1px solid var(--md-sys-color-outline-variant)' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <span style={{ fontSize: '14px', fontWeight: '600' }}>Dark Theme</span>
              <span style={{ fontSize: '11px', color: 'var(--md-sys-color-outline)' }}>Toggle dark/light mode aesthetics</span>
            </div>
            
            <button className="icon-btn" onClick={onToggleTheme} style={{ color: 'var(--md-sys-color-primary)', backgroundColor: 'var(--md-sys-color-secondary-container)' }}>
              <span className="material-symbols-outlined">
                {darkTheme ? 'light_mode' : 'dark_mode'}
              </span>
            </button>
          </div>

          {/* Backup & Export Group */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <span style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--md-sys-color-primary)', letterSpacing: '0.5px' }}>
              DATA UTILITIES
            </span>

            {/* Export CSV Button */}
            <button 
              className="btn btn-tonal" 
              style={{ display: 'flex', alignItems: 'center', gap: '12px', justifyContent: 'flex-start', borderRadius: '14px', padding: '12px 16px' }}
              onClick={handleExportCSV}
            >
              <span className="material-symbols-outlined">csv</span>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '13px', fontWeight: '600' }}>Export CSV</span>
                <span style={{ fontSize: '10px', opacity: 0.7 }}>Save expenses for Excel/Spreadsheets</span>
              </div>
            </button>

            {/* Backup JSON Button */}
            <button 
              className="btn btn-tonal" 
              style={{ display: 'flex', alignItems: 'center', gap: '12px', justifyContent: 'flex-start', borderRadius: '14px', padding: '12px 16px' }}
              onClick={handleBackupJSON}
            >
              <span className="material-symbols-outlined">download</span>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '13px', fontWeight: '600' }}>Download JSON Backup</span>
                <span style={{ fontSize: '10px', opacity: 0.7 }}>Secure portable data file</span>
              </div>
            </button>

            {/* Restore JSON Button */}
            <button 
              className="btn btn-tonal" 
              style={{ display: 'flex', alignItems: 'center', gap: '12px', justifyContent: 'flex-start', borderRadius: '14px', padding: '12px 16px' }}
              onClick={triggerFileInput}
            >
              <span className="material-symbols-outlined">upload_file</span>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '13px', fontWeight: '600' }}>Restore JSON Backup</span>
                <span style={{ fontSize: '10px', opacity: 0.7 }}>Import records from a backup file</span>
              </div>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              style={{ display: 'none' }}
              accept=".json"
              onChange={handleFileChange}
            />
          </div>

          {/* Developer/Reset Zone */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--md-sys-color-error)', letterSpacing: '0.5px' }}>
              DANGER ZONE
            </span>

            {/* Populate Demo Data */}
            <button 
              className="btn btn-outline" 
              style={{ display: 'flex', alignItems: 'center', gap: '12px', justifyContent: 'flex-start', borderRadius: '14px', padding: '12px 16px', color: 'var(--md-sys-color-primary)', borderColor: 'var(--md-sys-color-primary)' }}
              onClick={() => {
                onLoadDemoData();
                onClose();
              }}
            >
              <span className="material-symbols-outlined">database</span>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '13px', fontWeight: '600' }}>Load Demo Data</span>
                <span style={{ fontSize: '10px', opacity: 0.7 }}>Re-seed database with mock records</span>
              </div>
            </button>

            {/* Clear Database */}
            <button 
              className="btn btn-outline" 
              style={{ display: 'flex', alignItems: 'center', gap: '12px', justifyContent: 'flex-start', borderRadius: '14px', padding: '12px 16px', color: 'var(--md-sys-color-error)', borderColor: 'var(--md-sys-color-error)' }}
              onClick={() => {
                onClearDatabase();
                onClose();
              }}
            >
              <span className="material-symbols-outlined">delete_forever</span>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '13px', fontWeight: '600' }}>Clear Database</span>
                <span style={{ fontSize: '10px', opacity: 0.7 }}>Delete all records permanently</span>
              </div>
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
