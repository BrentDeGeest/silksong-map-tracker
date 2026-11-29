/**
 * Spam filter for the "Silksong Tracker reports (answers)" Google Sheet.
 *
 * The app already limits how often one phone can send a report, but the Google Form's address is public,
 * so someone could send reports around the app with a script. This runs inside the sheet every time a
 * report arrives and moves anything that looks like spam to a separate tab called "Filtered", with the reason.
 * Nothing is deleted: if a real report ends up there, copy it back by hand.
 *
 * Setup (once, about 3 minutes):
 *  1. Open the sheet, then Extensions > Apps Script.
 *  2. Delete what is in Code.gs, paste this whole file, and click Save.
 *  3. Pick "setup" in the function list at the top and click Run. Google asks for permission the first
 *     time: choose your account, then Advanced > Go to (project name) > Allow. It only touches this sheet.
 *  4. Done. Run "testFilter" if you want to see it work without sending anything.
 *
 * To change the limits, edit LIMITS below and click Save.
 */

const LIMITS = {
  minLength: 3,          // shorter messages are filtered
  maxLength: 1000,       // the app never sends more than this
  maxAboutLength: 300,
  maxDetailsLength: 3000,
  perInstallPerHour: 6,  // reports from one install (the "uid" in Details) in the last hour
  perInstallPerDay: 20,
  allPerHour: 60,        // everyone together: above this, something is flooding the form
  maxLinks: 1,           // messages with more links than this look like advertising
};

const RESPONSES_TAB_ID = 339482474; // the "Form responses" tab (gid in its address)
const FILTERED_TAB = 'Filtered';
const COL = { time: 1, type: 2, message: 3, about: 4, details: 5 };

function setup() {
  const ss = SpreadsheetApp.getActive();
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'onReport').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('onReport').forSpreadsheet(ss).onFormSubmit().create();
  filteredTab_();
  SpreadsheetApp.getUi && ss.toast('The spam filter is on. New reports are checked as they arrive.', 'Silksong Tracker', 8);
}

function onReport(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sheet = e && e.range ? e.range.getSheet() : responsesTab_();
    const row = e && e.range ? e.range.getRow() : sheet.getLastRow();
    checkRow_(sheet, row);
  } finally {
    lock.releaseLock();
  }
}

function checkRow_(sheet, row) {
  const width = Math.max(sheet.getLastColumn(), COL.details);
  const values = sheet.getRange(row, 1, 1, width).getValues()[0];
  const reason = spamReason_(sheet, row, values);

  // Text that starts with = + - @ could be read as a formula when the sheet is exported: keep it as plain text.
  [COL.type, COL.message, COL.about, COL.details].forEach(c => {
    const v = values[c - 1];
    if (typeof v === 'string' && /^[=+\-@]/.test(v)) { values[c - 1] = "'" + v; sheet.getRange(row, c).setValue("'" + v); }
  });

  if (!reason) return;
  filteredTab_().appendRow([new Date(), reason].concat(values));
  sheet.deleteRow(row);
}

function spamReason_(sheet, row, values) {
  const type = String(values[COL.type - 1] || '');
  const msg = String(values[COL.message - 1] || '');
  const about = String(values[COL.about - 1] || '');
  const details = String(values[COL.details - 1] || '');

  if (!/^(Bug|Suggestion|Problem|Idea)$/.test(type)) return 'Unknown type';
  if (msg.trim().length < LIMITS.minLength) return 'Message too short';
  if (msg.length > LIMITS.maxLength) return 'Message too long';
  if (about.length > LIMITS.maxAboutLength || details.length > LIMITS.maxDetailsLength) return 'Too long (not sent by the app)';
  if ((msg.match(/https?:\/\/|www\./gi) || []).length > LIMITS.maxLinks) return 'Too many links';

  let info = null;
  try { info = JSON.parse(details); } catch (err) {}
  if (!info || typeof info !== 'object' || !info.v || !info.uid) return 'Not sent by the app (no version or install id)';

  // Look back over recent rows for floods and repeats.
  const now = Date.now(), first = Math.max(2, row - 300);
  const prev = row > first ? sheet.getRange(first, 1, row - first, COL.details).getValues() : [];
  let all = 0, mineHour = 0, mineDay = 0, same = false;
  const norm = s => String(s || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  prev.forEach(r => {
    const t = r[COL.time - 1] instanceof Date ? r[COL.time - 1].getTime() : 0;
    if (!t || now - t > 864e5) return;
    const hour = now - t < 36e5;
    if (hour) all++;
    let u = null;
    try { u = JSON.parse(r[COL.details - 1]).uid; } catch (err) {}
    if (u && u === info.uid) {
      mineDay++;
      if (hour) mineHour++;
      if (norm(r[COL.message - 1]) === norm(msg)) same = true;
    }
  });
  if (same) return 'Same message sent again';
  if (mineHour >= LIMITS.perInstallPerHour) return 'Too many from one install this hour';
  if (mineDay >= LIMITS.perInstallPerDay) return 'Too many from one install today';
  if (all >= LIMITS.allPerHour) return 'Flood: too many reports this hour';
  return '';
}

function responsesTab_() {
  const ss = SpreadsheetApp.getActive();
  return ss.getSheets().find(s => s.getSheetId() === RESPONSES_TAB_ID) || ss.getSheets()[0];
}

function filteredTab_() {
  const ss = SpreadsheetApp.getActive();
  let t = ss.getSheetByName(FILTERED_TAB);
  if (!t) {
    t = ss.insertSheet(FILTERED_TAB);
    t.appendRow(['Filtered at', 'Why', 'Time', 'Type', 'Message', 'About', 'Details']);
    t.setFrozenRows(1);
  }
  return t;
}

// Shows what the filter would say about a few made-up reports, without touching the sheet.
function testFilter() {
  const fake = { getRange: () => ({ getValues: () => [] }) };
  const ok = JSON.stringify({ v: '43', uid: 'test1' });
  [
    ['Bug', 'The bench in Moss Grotto is in the wrong spot', 'Bench · Moss Grotto', ok],
    ['Bug', 'hi', '', ok],
    ['Bug', 'Buy now http://a.example http://b.example', '', ok],
    ['Bug', 'A message with no app details', '', ''],
    ['Spam', 'Hello', '', ok],
  ].forEach(r => Logger.log(r[1] + '  ->  ' + (spamReason_(fake, 2, [new Date()].concat(r)) || 'kept')));
}
