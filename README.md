# Rupee Ledger

A personal daily expense tracker that runs entirely in your browser. Log what you spend, see it on a calendar, and check your monthly summary — no account, no server, your data stays on your device.

Built with React + Vite as an installable PWA, with expenses stored locally in IndexedDB (via Dexie), so it keeps working offline after the first load.

## Features

- **Add / edit / delete expenses** — title, amount (₹), category, notes, date and time
- **Dashboard** — recent expenses at a glance
- **Calendar view** — see spending day by day
- **History** — search by title/notes, filter by category or month
- **Monthly summary** — totals broken down by category
- **Categories** — Food, Travel, Tea/Coffee, Shopping, Entertainment, Home, Medical, Education, Recharge, Work, Others
- **Backup & restore** — export all expenses as a JSON file and restore from it later (Settings)
- **Demo data** — load sample expenses from Settings to try the app out
- **Dark / light theme** — follows your system preference, switchable in the app
- **Offline-first PWA** — installable on your phone home screen, works without internet

## Run it locally

You need Node.js installed. Then:

```bash
git clone https://github.com/tejraghuveer/Rupee-Ledger.git
cd Rupee-Ledger
npm install
npm run dev
```

Open the local URL Vite prints (usually `http://localhost:5173`).

Other scripts:

```bash
npm run build    # production build into dist/
npm run preview  # preview the production build
npm run lint     # run oxlint
```

## How your data is stored

Expenses are saved in your browser's IndexedDB database (`ExpenseTrackerDatabase`), not on any server. That means:

- Clearing site data / browser storage deletes your expenses — use the JSON backup in Settings if you want to keep them.
- Your data does not sync between devices; export on one device and restore on the other to move it.

## Project structure

```
src/
  App.jsx            # main app, screen navigation, theme
  db.js              # Dexie/IndexedDB setup + expense helpers (add, search, backup)
  constants.js       # expense categories
  components/
    Dashboard.jsx        # home screen with recent expenses
    CalendarView.jsx     # calendar of daily spending
    HistoryView.jsx      # searchable, filterable expense list
    MonthlySummary.jsx   # monthly totals by category
    AddExpenseForm.jsx   # add / edit expense form
    ExpenseDetailsSheet.jsx
    SettingsSheet.jsx    # backup, restore, demo data, clear data
    ConfirmationDialog.jsx
```

## Tech stack

- React 19 + Vite
- Dexie (IndexedDB) for offline local storage
- vite-plugin-pwa for installable/offline support
- Material Symbols icons + Inter font
