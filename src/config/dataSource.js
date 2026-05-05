// ─── DATA SOURCE CONFIGURATION ─────────────────────────────────────────────
// Replace YOUR_SHEET_ID with your Google Sheets document ID.
// Found in the URL: https://docs.google.com/spreadsheets/d/YOUR_SHEET_ID/edit
//
// Make sure the sheet is shared as "Anyone with the link can view"
// Sheet names must match exactly (case-sensitive).

export const SHEET_ID = '1GHb36a5XG8J6zk6hXNXEfMWa7cXKUL-WbxWcbyHxjf8';

export const DATA_SOURCES = {
  fullTime: {
    label: 'Full-Time',
    sheetName: 'FullTime',
    url: `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=FullTime`,
  },
  partTime: {
    label: 'Part-Time',
    sheetName: 'PartTime',
    url: `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=PartTime`,
  },
};

// Auto-refresh interval in milliseconds (30 seconds)
export const REFRESH_INTERVAL = 30_000;

// Returns true when no real Sheet ID has been configured yet
export const isUsingMockData = () => SHEET_ID === 'YOUR_SHEET_ID';
