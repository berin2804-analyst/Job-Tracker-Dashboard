import Papa from 'papaparse';
import { DATA_SOURCES } from '../config/dataSource';
import { parseFullTimeData, parsePartTimeData } from '../utils/dataParser';

const FETCH_TIMEOUT_MS = 10000;

export class SheetsError extends Error {
  constructor(message, errorType) {
    super(message);
    this.name = 'SheetsError';
    this.errorType = errorType;
  }
}

export async function fetchSheetData(mode) {
  const source = mode === 'fulltime' ? DATA_SOURCES.fullTime : DATA_SOURCES.partTime;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  let response;
  try {
    response = await fetch(source.url, { cache: 'no-store', signal: controller.signal });
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      throw new SheetsError('Request timed out after 10 seconds. Check your internet connection.', 'network');
    }
    throw new SheetsError('Network error — could not reach Google Sheets. (' + err.message + ')', 'network');
  }
  clearTimeout(timeoutId);

  if (!response.ok) {
    if (response.status === 400 || response.status === 404) {
      throw new SheetsError(
        'Sheet not found (HTTP ' + response.status + '). Check SHEET_ID in src/config/dataSource.js and ensure the tab is named "' + source.sheetName + '" exactly.',
        'config'
      );
    }
    if (response.status === 401 || response.status === 403) {
      throw new SheetsError(
        'Access denied (HTTP ' + response.status + '). Share the sheet as "Anyone with the link → Viewer".',
        'config'
      );
    }
    throw new SheetsError('Google Sheets returned HTTP ' + response.status + '. Try again in a moment.', 'http');
  }

  let text;
  try {
    text = await response.text();
  } catch (err) {
    throw new SheetsError('Failed to read response: ' + err.message, 'parse');
  }

  const { data: rows } = Papa.parse(text, {
    header: true,
    skipEmptyLines: true,
    transformHeader: h => h.trim().toLowerCase().replace(/\s+/g, '_'),
  });

  if (!rows || rows.length === 0) {
    throw new SheetsError('The "' + source.sheetName + '" sheet is empty. Add at least one row of data.', 'empty');
  }

  try {
    return mode === 'fulltime' ? parseFullTimeData(rows) : parsePartTimeData(rows);
  } catch (err) {
    throw new SheetsError('Data looks malformed — check column headers match the schema. (' + err.message + ')', 'parse');
  }
}
