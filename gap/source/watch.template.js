/**
 * Daily check: does BigQuery still match Google Ads?
 * Reads both, compares every day and campaign, and emails you the likely cause when they differ.
 * It only reads. It never changes your ads or your tables.
 * Made by Shahoud Shahid, https://shahoud867.github.io/Portfolio/gap/watch/
 * Free to use and change. No warranty.
 */
const CONFIG = @CONFIG;

function main() {
  const account = AdsApp.currentAccount(), zone = account.getTimeZone();
  const title = account.getName() + ' (' + account.getCustomerId() + ')';
  const day = n => Utilities.formatDate(new Date(Date.now() - n * 864e5), zone, 'yyyy-MM-dd');
  const from = day(CONFIG.newestDaysToSkip + CONFIG.daysToCheck), to = day(CONFIG.newestDaysToSkip + 1);
  let r;
  try {
    r = diagnose(readAds(from, to), readBigQuery(from, to), 'cost');
  } catch (e) {
    // a check that dies quietly is worse than no check
    MailApp.sendEmail(CONFIG.email, 'Ad data check could not run: ' + title, 'The daily check stopped with this message:\n\n' + e.message + '\n\nUntil this is fixed, nobody is checking whether BigQuery matches Google Ads.');
    throw e;
  }
  const limit = Math.max(1, r.totalA * CONFIG.allowedDifferencePercent / 100);
  const wrong = r.diff.reduce((s, d) => s + Math.abs(d.a - d.b), 0);
  Logger.log(from + ' to ' + to + ': Google Ads ' + r.totalA.toFixed(2) + ', BigQuery ' + r.totalB.toFixed(2) + ', rows apart by ' + wrong.toFixed(2));
  if (wrong > limit) MailApp.sendEmail(CONFIG.email, 'BigQuery does not match Google Ads: ' + title, message(r, from, to, account.getCurrencyCode()));
  else if (CONFIG.mondayMail && Utilities.formatDate(new Date(), zone, 'u') === '1') MailApp.sendEmail(CONFIG.email, 'Ad data is fine: ' + title, 'BigQuery and Google Ads match from ' + from + ' to ' + to + '. You get this mail every Monday, so you know the check still runs.');
}

function readAds(from, to) {
  const rows = [], it = AdsApp.search("SELECT campaign.id, campaign.name, segments.date, metrics.cost_micros FROM campaign WHERE metrics.cost_micros > 0 AND segments.date BETWEEN '" + from + "' AND '" + to + "'");
  while (it.hasNext()) {
    const x = it.next();
    rows.push({ day: toDay(x.segments.date), camp: String(CONFIG.campaignIsId ? x.campaign.id : x.campaign.name), cost: Number(x.metrics.costMicros) / 1e6 });
  }
  return { rows: rows, has: { date: true, campaign: !!CONFIG.campaignColumn, cost: true } };
}

function readBigQuery(from, to) {
  const q = s => '`' + s + '`', camp = CONFIG.campaignColumn ? 'CAST(' + q(CONFIG.campaignColumn) + ' AS STRING)' : "''";
  const sql = 'SELECT CAST(CAST(' + q(CONFIG.dateColumn) + ' AS DATE) AS STRING), ' + camp + ', SUM(CAST(' + q(CONFIG.costColumn) + ' AS FLOAT64)) FROM ' + q(CONFIG.table) +
    ' WHERE CAST(' + q(CONFIG.dateColumn) + " AS DATE) BETWEEN DATE '" + from + "' AND DATE '" + to + "' GROUP BY 1, 2";
  let res = BigQuery.Jobs.query({ query: sql, useLegacySql: false, timeoutMs: 60000 }, CONFIG.project);
  const job = res.jobReference, rows = [];
  for (let i = 0; !res.jobComplete; i++) {
    if (i > 60) throw new Error('BigQuery took too long to answer.');
    Utilities.sleep(2000);
    res = BigQuery.Jobs.getQueryResults(CONFIG.project, job.jobId, { location: job.location });
  }
  for (;;) {
    (res.rows || []).forEach(x => {
      const d = toDay(x.f[0].v);
      if (d != null) rows.push({ day: d, camp: String(x.f[1].v == null ? '' : x.f[1].v).trim().replace(/\s+/g, ' '), cost: Number(x.f[2].v || 0) / CONFIG.costDivideBy });
    });
    if (!res.pageToken) break;
    res = BigQuery.Jobs.getQueryResults(CONFIG.project, job.jobId, { pageToken: res.pageToken, location: job.location });
  }
  return { rows: rows, has: { date: true, campaign: !!CONFIG.campaignColumn, cost: true } };
}

function message(r, from, to, cur) {
  const money = n => (n < 0 ? '-' : '') + cur + ' ' + Math.abs(n).toFixed(2), days = l => l.length > 8 ? l.slice(0, 8).map(dayText).join(', ') + ' and ' + (l.length - 8) + ' more' : l.map(dayText).join(', ');
  const L = ['From ' + from + ' to ' + to, 'Google Ads: ' + money(r.totalA), 'BigQuery:   ' + money(r.totalB), 'Difference: ' + money(r.gap), ''];
  if (!r.findings.length) L.push('No clear pattern was found. These rows differ most:');
  r.findings.slice().sort((x, y) => Math.abs(y.amount) - Math.abs(x.amount)).forEach((f, i) => {
    const t = TEXT[f.id] || [f.id, ''];
    L.push((i + 1) + '. ' + t[0] + ' (' + (Math.abs(f.amount) < 0.005 ? '0 in total' : money(f.amount)) + ')');
    if (f.days && f.days.length) L.push('   Days: ' + days(f.days));
    if (f.camps) L.push('   Campaigns: ' + f.camps.slice(0, 8).join(', '));
    if (f.pairs) L.push('   Names: ' + f.pairs.slice(0, 8).map(p => p[0] + ' is now ' + p[1]).join(', '));
    if (f.factor) L.push('   Factor: ' + (+f.factor.toFixed(4)));
    L.push('   Fix: ' + t[1], '');
  });
  if (r.findings.length && r.left.length) L.push('Still open: ' + money(r.rest) + '. These rows differ most:');
  r.left.slice(0, 5).forEach(x => L.push('   ' + dayText(x.day) + ' ' + (x.camp || '') + ': Google Ads ' + money(x.a) + ', BigQuery ' + money(x.b)));
  L.push('', 'A cause is a strong hint, not a proof. Check it before you change anything.', 'More about each cause: https://shahoud867.github.io/Portfolio/gap/');
  return L.join('\n');
}

const TEXT = @TEXT;

// ---- The part that finds the cause. The same code runs on the website above. ----
@ENGINE
