// ─── src/utils/analytics.js ──────────────────────────────────────────────────
// All analytics functions assume data has already been normalised by dataParser.
// Invalid enum values are replaced with defaults at parse time, so charts here
// only need to exclude the sentinel "Other" / "Unknown" default buckets when
// they would pollute comparisons (e.g. "best source" shouldn't report "Other").

import { parseISO, isValid, differenceInDays } from 'date-fns';
import {
  DEFAULT_JOB_SOURCE,
  DEFAULT_COMPANY_TIER,
  DEFAULT_LOCATION_COUNTRY,
  DEFAULT_JOB_TYPE,
} from '../config/enums.js';

export const FULL_TIME_STAGES = ['Applied','OA','HR Screen','Technical Interview','Final Round','Offer','Rejected'];
export const PART_TIME_STAGES = ['Applied','Interview','Offer','Rejected'];

// ── KPIs ─────────────────────────────────────────────────────────────────────

export function computeKPIs(data, mode) {
  const interviewStages = mode === 'fulltime'
    ? ['HR Screen','Technical Interview','Final Round','Offer']
    : ['Interview','Offer'];
  const total          = data.length;
  const interviews     = data.filter(d => interviewStages.includes(d.status)).length;
  const offers         = data.filter(d => d.status === 'Offer').length;
  const rejected       = data.filter(d => d.status === 'Rejected').length;
  const conversionRate = total > 0 ? ((offers / total) * 100).toFixed(1) : 0;
  return { total, interviews, offers, rejected, conversionRate };
}

// ── Funnel ────────────────────────────────────────────────────────────────────

export function computeFunnelWithDropoff(data, mode) {
  const stages   = mode === 'fulltime' ? FULL_TIME_STAGES : PART_TIME_STAGES;
  const pipeline = stages.filter(s => s !== 'Rejected');

  // Only count rows whose status is a recognised stage (enum validation already
  // handles this, but guard defensively in case of addLocalItem entries).
  const validData = data.filter(d => stages.includes(d.status));

  const counts = pipeline.map(stage => {
    const stageIdx = stages.indexOf(stage);
    const count = validData.filter(d => {
      const idx = stages.indexOf(d.status);
      return idx >= stageIdx && d.status !== 'Rejected';
    }).length;
    return { stage, count };
  });

  const top = counts[0]?.count || 1;
  let maxDropPct = 0, bottleneckIdx = -1;
  counts.forEach((item, idx) => {
    if (idx === 0) return;
    const prev = counts[idx - 1].count;
    if (prev > 0) {
      const pct = ((prev - item.count) / prev) * 100;
      if (pct > maxDropPct) { maxDropPct = pct; bottleneckIdx = idx; }
    }
  });

  return counts.map((item, idx) => {
    const prev         = idx > 0 ? counts[idx - 1].count : item.count;
    const dropoffCount = idx > 0 ? prev - item.count : 0;
    const dropoffPct   = prev > 0 && idx > 0 ? Math.round((dropoffCount / prev) * 100) : 0;
    const retentionPct = top > 0 ? Math.round((item.count / top) * 100) : 100;
    const isBottleneck = idx === bottleneckIdx && dropoffPct >= 30;
    return { stage: item.stage, count: item.count, dropoffCount, dropoffPct, retentionPct, isBottleneck };
  });
}

export const computeFunnel = computeFunnelWithDropoff;

// ── Time Series ───────────────────────────────────────────────────────────────

export function computeTimeSeries(data) {
  const counts = {};
  data.forEach(d => {
    if (!d.application_date) return;
    const date = d.application_date.slice(0, 10);
    counts[date] = (counts[date] || 0) + 1;
  });
  return Object.entries(counts)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, count]) => ({ date, count }));
}

// ── Conversion by dimension ───────────────────────────────────────────────────

/**
 * Groups data by a categorical field and computes conversion rates.
 *
 * `excludeDefaults` — set of default/sentinel values to omit from the output.
 * When a field resolves to its sentinel (e.g. "Other" for job_source) it means
 * the original value was invalid/missing, so it shouldn't skew "best channel"
 * or "strongest market" comparisons.  We still include it in raw counts but
 * strip it from ranked/insight outputs via the filter helpers below.
 */
function conversionByDimension(data, key, excludeDefaults = new Set()) {
  const groups = {};
  data.forEach(d => {
    const k = d[key] || 'Unknown';
    if (!groups[k]) groups[k] = { total: 0, offers: 0, interviews: 0 };
    groups[k].total++;
    if (d.status === 'Offer') groups[k].offers++;
    if (['HR Screen','Technical Interview','Final Round','Offer','Interview'].includes(d.status)) groups[k].interviews++;
  });

  return Object.entries(groups)
    .filter(([name]) => !excludeDefaults.has(name))   // strip sentinel buckets
    .filter(([, v]) => v.total >= 1)
    .map(([name, v]) => ({
      name,
      total:         v.total,
      offers:        v.offers,
      interviews:    v.interviews,
      offerRate:     v.total > 0 ? +((v.offers    / v.total) * 100).toFixed(1) : 0,
      interviewRate: v.total > 0 ? +((v.interviews / v.total) * 100).toFixed(1) : 0,
    }))
    .sort((a, b) => b.total - a.total);
}

// Public helpers — each passes its own sentinel default so it's excluded from charts.
export const conversionBySource  = (data) => conversionByDimension(data, 'job_source',       new Set([DEFAULT_JOB_SOURCE]));
export const conversionByCountry = (data) => conversionByDimension(data, 'location_country', new Set([DEFAULT_LOCATION_COUNTRY]));
export const conversionByTier    = (data) => conversionByDimension(data, 'company_tier',     new Set([DEFAULT_COMPANY_TIER]));
export const conversionByJobType = (data) => conversionByDimension(data, 'job_type',         new Set([DEFAULT_JOB_TYPE]));

// ── Derived metrics ───────────────────────────────────────────────────────────

export function computeAvgDaysToInterview(data, mode) {
  const interviewStages = mode === 'fulltime'
    ? ['HR Screen','Technical Interview','Final Round','Offer']
    : ['Interview','Offer'];
  const reached = data.filter(d => interviewStages.includes(d.status) && d.application_date);
  if (reached.length < 2) return null;
  const days = reached.map(d => {
    try {
      const dt = parseISO(d.application_date);
      const n  = differenceInDays(new Date(), dt);
      return isValid(dt) && n >= 0 && n <= 365 ? n : null;
    } catch { return null; }
  }).filter(d => d !== null);
  if (!days.length) return null;
  return Math.round(days.reduce((a, b) => a + b, 0) / days.length);
}

export function rankSourcesByOffers(data) {
  return conversionBySource(data)
    .filter(s => s.total >= 2)
    .sort((a, b) => b.offerRate - a.offerRate || b.interviewRate - a.interviewRate);
}

export function computeUnderperformers(data) {
  const bySource = conversionBySource(data).filter(s => s.total >= 3);
  if (bySource.length < 2) return [];
  const avg = bySource.reduce((s, x) => s + x.interviewRate, 0) / bySource.length;
  return bySource.filter(s => s.interviewRate < avg * 0.45).sort((a, b) => b.total - a.total);
}

// ── Smart Insights ────────────────────────────────────────────────────────────

export function computeInsights(data, mode) {
  const insights = [];
  if (!data.length) {
    return [{ icon: '📊', type: 'info', title: 'No data yet', text: 'Add some applications and insights will appear here automatically.' }];
  }

  const funnelData  = computeFunnelWithDropoff(data, mode);
  const sourceRanks = rankSourcesByOffers(data);
  const underperfs  = computeUnderperformers(data);
  const avgDays     = computeAvgDaysToInterview(data, mode);

  // ── WINS ──────────────────────────────────────────────────────────────────
  const offerCount = data.filter(d => d.status === 'Offer').length;
  if (offerCount > 0) {
    insights.push({
      icon: '🎉', type: 'win',
      title: offerCount + ' Offer' + (offerCount > 1 ? 's' : '') + ' Received',
      text: 'You have converted ' + offerCount + ' application' + (offerCount > 1 ? 's' : '') + ' to an offer.',
      action: 'Compare compensation, growth trajectory, and culture before deciding.',
      metric: offerCount + ' offer' + (offerCount > 1 ? 's' : ''),
    });
  }

  if (mode === 'fulltime') {
    const referrals    = data.filter(d => d.referral === 'Yes');
    const nonReferrals = data.filter(d => d.referral === 'No');
    if (referrals.length > 0 && nonReferrals.length > 0) {
      const rRate = referrals.filter(d => ['HR Screen','Technical Interview','Final Round','Offer'].includes(d.status)).length / referrals.length;
      const nRate = nonReferrals.filter(d => ['HR Screen','Technical Interview','Final Round','Offer'].includes(d.status)).length / nonReferrals.length;
      if (rRate > nRate + 0.05) {
        insights.push({
          icon: '🤝', type: 'win',
          title: 'Referrals Are Working',
          text: 'Referred applications convert at ' + (rRate * 100).toFixed(0) + '% vs ' + (nRate * 100).toFixed(0) + '% for cold apps.',
          action: 'Prioritise reaching out to alumni and LinkedIn connections before applying cold.',
          metric: '+' + Math.round((rRate - nRate) * 100) + 'pp uplift',
        });
      }
    }

    const byCountry   = conversionByCountry(data).sort((a, b) => b.interviewRate - a.interviewRate);
    const bestCountry = byCountry[0];
    if (bestCountry && bestCountry.interviewRate > 0 && byCountry.length > 1) {
      insights.push({
        icon: '🌏', type: 'win',
        title: 'Strongest Market: ' + bestCountry.name,
        text: bestCountry.interviewRate + '% interview rate across ' + bestCountry.total + ' applications.',
        action: 'Consider allocating more applications toward ' + bestCountry.name + ' roles.',
        metric: bestCountry.interviewRate + '% interview rate',
      });
    }

    const byTier = conversionByTier(data).sort((a, b) => b.interviewRate - a.interviewRate);
    if (byTier[0] && byTier[0].interviewRate > 0 && byTier.length > 1) {
      insights.push({
        icon: '🏢', type: 'win',
        title: byTier[0].name + ' Firms Respond Well',
        text: byTier[0].interviewRate + '% interview rate at ' + byTier[0].name + ' companies.',
        action: 'Tailor your resume specifically for ' + byTier[0].name + ' firm expectations.',
        metric: byTier[0].interviewRate + '% interview rate',
      });
    }
  }

  if (sourceRanks.length > 0 && sourceRanks[0].offerRate > 0) {
    const best = sourceRanks[0];
    insights.push({
      icon: '🎯', type: 'win',
      title: 'Best Offer Channel: ' + best.name,
      text: best.name + ' delivered ' + best.offers + ' offer' + (best.offers !== 1 ? 's' : '') + ' from ' + best.total + ' applications (' + best.offerRate + '% offer rate).',
      action: 'Double down on ' + best.name + ' — it is your highest-ROI sourcing channel.',
      metric: best.offerRate + '% offer rate',
    });
  }

  // ── WARNINGS ──────────────────────────────────────────────────────────────
  const bottleneck = funnelData.find(f => f.isBottleneck);
  if (bottleneck) {
    insights.push({
      icon: '⚡', type: 'warning',
      title: 'Bottleneck: "' + bottleneck.stage + '"',
      text: bottleneck.dropoffPct + '% of candidates drop off at the "' + bottleneck.stage + '" stage (' + bottleneck.dropoffCount + ' lost).',
      action: 'Focus prep effort on "' + bottleneck.stage + '". Research common formats and practice deliberately.',
      metric: bottleneck.dropoffPct + '% drop-off',
    });
  }

  if (underperfs.length > 0) {
    const u = underperfs[0];
    insights.push({
      icon: '🚫', type: 'warning',
      title: 'Low-ROI Channel: ' + u.name,
      text: u.name + ' has ' + u.total + ' applications but only ' + u.interviewRate + '% interview rate.',
      action: 'Reduce volume from ' + u.name + ' and redirect time to higher-converting channels.',
      metric: u.interviewRate + '% from ' + u.total + ' apps',
    });
  }

  const urgent = data.filter(d => {
    if (!d.deadline) return false;
    try {
      const dl   = parseISO(d.deadline);
      const days = differenceInDays(dl, new Date());
      return isValid(dl) && days >= 0 && days <= 7;
    } catch { return false; }
  });
  if (urgent.length > 0) {
    const critical = urgent.filter(d => {
      try { return differenceInDays(parseISO(d.deadline), new Date()) <= 3; } catch { return false; }
    });
    insights.push({
      icon: '⏰', type: 'warning',
      title: urgent.length + ' Deadline' + (urgent.length > 1 ? 's' : '') + ' This Week',
      text: urgent.length + ' application' + (urgent.length > 1 ? 's have' : ' has') + ' a deadline within 7 days' + (critical.length ? ', including ' + critical.length + ' in the next 3 days' : '') + '.',
      action: 'Review and action these immediately.',
      metric: urgent.length + ' due soon',
    });
  }

  // ── INFO / ACTIONS ────────────────────────────────────────────────────────
  if (avgDays !== null) {
    const fast = avgDays <= 14;
    insights.push({
      icon: '⏱', type: fast ? 'info' : 'action',
      title: 'Avg ' + avgDays + ' Days to Interview',
      text: 'Applications that reached interview stage did so ' + avgDays + ' days after submission on average.',
      action: avgDays > 21
        ? 'Send polite follow-up emails after 2 weeks of silence — it can re-activate stalled applications.'
        : 'Your pipeline is moving at a healthy pace. Keep up the momentum.',
      metric: avgDays + ' days avg',
    });
  }

  if (mode === 'parttime') {
    const walkIns    = data.filter(d => d.walk_in === 'Yes');
    const nonWalkIns = data.filter(d => d.walk_in === 'No');
    if (walkIns.length > 0 && nonWalkIns.length > 0) {
      const wRate = walkIns.filter(d => ['Interview','Offer'].includes(d.status)).length / walkIns.length;
      const nRate = nonWalkIns.filter(d => ['Interview','Offer'].includes(d.status)).length / nonWalkIns.length;
      if (wRate > nRate + 0.05) {
        insights.push({
          icon: '🚶', type: 'win',
          title: 'Walk-ins Convert Better',
          text: 'Walk-in applications convert at ' + (wRate * 100).toFixed(0) + '% vs ' + (nRate * 100).toFixed(0) + '% for online apps.',
          action: 'Schedule dedicated walk-in sessions. Show up during off-peak hours.',
          metric: Math.round((wRate - nRate) * 100) + 'pp uplift',
        });
      }
    }
  }

  return insights;
}

// ── Deadline helpers ──────────────────────────────────────────────────────────

export function getDeadlineStatus(deadline) {
  if (!deadline) return null;
  try {
    const dl   = parseISO(deadline);
    if (!isValid(dl)) return null;
    const days = differenceInDays(dl, new Date());
    if (days < 0)  return 'expired';
    if (days <= 3) return 'critical';
    if (days <= 7) return 'warning';
    return 'ok';
  } catch { return null; }
}
