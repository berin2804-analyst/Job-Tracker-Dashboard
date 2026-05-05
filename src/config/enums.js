// ─── src/config/enums.js ────────────────────────────────────────────────────
// Single source of truth for every categorical field in both schemas.
// normalizeEnum() lives in dataParser but consumes these sets.

// ── Shared ──────────────────────────────────────────────────────────────────

export const VALID_JOB_SOURCES = new Set([
  'LinkedIn', 'Indeed', 'Company Website', 'Referral',
  'Glassdoor', 'Handshake', 'AngelList', 'Seek',
  'Google Jobs', 'Networking', 'Careers Page', 'Other',
]);

export const DEFAULT_JOB_SOURCE = 'Other';

// ── Full-Time schema ─────────────────────────────────────────────────────────

export const FULL_TIME_STATUSES = new Set([
  'Applied', 'OA', 'HR Screen', 'Technical Interview',
  'Final Round', 'Offer', 'Rejected',
]);

export const DEFAULT_FULL_TIME_STATUS = 'Applied';

export const VALID_COMPANY_TIERS = new Set([
  'Big 4', 'MBB', 'Tier 1', 'Tier 2', 'Tier 3',
  'Startup', 'SME', 'Government', 'Non-Profit', 'Other',
]);

export const DEFAULT_COMPANY_TIER = 'Other';

export const VALID_LOCATIONS_COUNTRY = new Set([
  'Australia', 'United States', 'United Kingdom', 'Canada',
  'Singapore', 'New Zealand', 'Germany', 'India',
  'Hong Kong', 'UAE', 'Other',
]);

export const DEFAULT_LOCATION_COUNTRY = 'Other';

export const VALID_JOB_TYPES = new Set([
  'Analyst', 'Associate', 'Consultant', 'Data Analyst',
  'Data Scientist', 'Software Engineer', 'Business Analyst',
  'Product Manager', 'Finance', 'Operations', 'Marketing', 'Other',
]);

export const DEFAULT_JOB_TYPE = 'Other';

export const VALID_VISA_REQUIRED = new Set(['Yes', 'No', 'Unknown']);
export const DEFAULT_VISA_REQUIRED = 'Unknown';

export const VALID_REFERRAL = new Set(['Yes', 'No']);
export const DEFAULT_REFERRAL = 'No';

// ── Part-Time schema ─────────────────────────────────────────────────────────

export const PART_TIME_STATUSES = new Set([
  'Applied', 'Interview', 'Offer', 'Rejected',
]);

export const DEFAULT_PART_TIME_STATUS = 'Applied';

export const VALID_WALK_IN = new Set(['Yes', 'No']);
export const DEFAULT_WALK_IN = 'No';

export const VALID_AVAILABILITY = new Set([
  'Weekdays', 'Weekends', 'Evenings', 'Flexible', 'Any',
]);

export const DEFAULT_AVAILABILITY = 'Flexible';
