// ─── src/utils/dataParser.js ─────────────────────────────────────────────────
// Parses raw CSV rows from Google Sheets into typed application objects.
// All categorical fields are normalised via normalizeEnum() before storage,
// so downstream analytics never see raw/misspelled/variant strings.

import {
  FULL_TIME_STATUSES,    DEFAULT_FULL_TIME_STATUS,
  PART_TIME_STATUSES,    DEFAULT_PART_TIME_STATUS,
  VALID_JOB_SOURCES,     DEFAULT_JOB_SOURCE,
  VALID_COMPANY_TIERS,   DEFAULT_COMPANY_TIER,
  VALID_LOCATIONS_COUNTRY, DEFAULT_LOCATION_COUNTRY,
  VALID_JOB_TYPES,       DEFAULT_JOB_TYPE,
  VALID_VISA_REQUIRED,   DEFAULT_VISA_REQUIRED,
  VALID_REFERRAL,        DEFAULT_REFERRAL,
  VALID_WALK_IN,         DEFAULT_WALK_IN,
  VALID_AVAILABILITY,    DEFAULT_AVAILABILITY,
} from '../config/enums.js';

// ── Primitives ───────────────────────────────────────────────────────────────

/** Coerce any raw CSV cell to a trimmed string (never undefined/null). */
const sanitize = (val) =>
  val === undefined || val === null ? '' : String(val).trim();

/**
 * Case-insensitive enum normalisation.
 *
 * Resolution order:
 *  1. Exact match in `validSet`        → return as-is
 *  2. Case-insensitive match           → return the canonical casing from the set
 *  3. No match                         → return `defaultVal`
 *
 * @param {string}  raw        Raw cell value (already sanitized)
 * @param {Set}     validSet   Set of canonical strings
 * @param {string}  defaultVal Fallback when nothing matches
 * @returns {string}
 */
export function normalizeEnum(raw, validSet, defaultVal) {
  if (!raw) return defaultVal;
  if (validSet.has(raw)) return raw;                      // exact match

  const lower = raw.toLowerCase();
  for (const canonical of validSet) {
    if (canonical.toLowerCase() === lower) return canonical; // case-insensitive
  }

  return defaultVal;                                      // unrecognised → default
}

// ── Full-Time schema ─────────────────────────────────────────────────────────

/**
 * Maps a raw CSV row to a typed full-time application object.
 * Invalid enum values are silently coerced to their defaults.
 */
export function parseFullTimeRow(row) {
  return {
    id:               sanitize(row.id)               || 'ft-' + Math.random().toString(36).slice(2),
    company:          sanitize(row.company),
    role:             sanitize(row.role),
    status:           normalizeEnum(sanitize(row.status),            FULL_TIME_STATUSES,     DEFAULT_FULL_TIME_STATUS),
    application_date: sanitize(row.application_date),
    deadline:         sanitize(row.deadline),
    job_source:       normalizeEnum(sanitize(row.job_source),        VALID_JOB_SOURCES,      DEFAULT_JOB_SOURCE),
    company_tier:     normalizeEnum(sanitize(row.company_tier),      VALID_COMPANY_TIERS,    DEFAULT_COMPANY_TIER),
    location_country: normalizeEnum(sanitize(row.location_country),  VALID_LOCATIONS_COUNTRY, DEFAULT_LOCATION_COUNTRY),
    job_type:         normalizeEnum(sanitize(row.job_type),          VALID_JOB_TYPES,        DEFAULT_JOB_TYPE),
    visa_required:    normalizeEnum(sanitize(row.visa_required),     VALID_VISA_REQUIRED,    DEFAULT_VISA_REQUIRED),
    referral:         normalizeEnum(sanitize(row.referral),          VALID_REFERRAL,         DEFAULT_REFERRAL),
    notes:            sanitize(row.notes),
    links:            sanitize(row.links),
  };
}

export function parseFullTimeData(rows) {
  return rows
    .map(parseFullTimeRow)
    .filter(r => r.company || r.role);   // drop completely empty rows
}

// ── Part-Time schema ─────────────────────────────────────────────────────────

/**
 * Maps a raw CSV row to a typed part-time application object.
 * Invalid enum values are silently coerced to their defaults.
 */
export function parsePartTimeRow(row) {
  return {
    id:               sanitize(row.id)               || 'pt-' + Math.random().toString(36).slice(2),
    company:          sanitize(row.company),
    role:             sanitize(row.role),
    status:           normalizeEnum(sanitize(row.status),       PART_TIME_STATUSES, DEFAULT_PART_TIME_STATUS),
    application_date: sanitize(row.application_date),
    deadline:         sanitize(row.deadline),
    job_source:       normalizeEnum(sanitize(row.job_source),   VALID_JOB_SOURCES,  DEFAULT_JOB_SOURCE),
    walk_in:          normalizeEnum(sanitize(row.walk_in),      VALID_WALK_IN,      DEFAULT_WALK_IN),
    availability:     normalizeEnum(sanitize(row.availability), VALID_AVAILABILITY, DEFAULT_AVAILABILITY),
    pay_rate:         sanitize(row.pay_rate),
    location:         sanitize(row.location),
    notes:            sanitize(row.notes),
    links:            sanitize(row.links),
  };
}

export function parsePartTimeData(rows) {
  return rows
    .map(parsePartTimeRow)
    .filter(r => r.company || r.role);   // drop completely empty rows
}
