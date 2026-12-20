/**
 * Credit Dost Diwali + New Year — Google Sheets sync (Apps Script web app).
 *
 * ONE script, TWO offers. The Diwali server posts { secret, rows: [...] } -> 'Diwali Leads' tab (unchanged).
 * The New Year server posts { secret, tab, orderId, values: [A..R] } -> 'New Year Leads' tab (see bottom of file).
 * Both use the same SYNC_SECRET script property.
 *
 * Original Diwali notes:
 *
 * Setup:
 *  1. Open your Google Sheet → Extensions → Apps Script. Replace Code.gs with this file.
 *  2. Project Settings (gear) → Script properties → Add property:
 *       SYNC_SECRET = <same long random value as SHEETS_WEBHOOK_SECRET in server/.env>
 *  3. Deploy → New deployment → type "Web app":
 *       Execute as: Me    Who has access: Anyone
 *     Copy the Web app URL (ends in /exec) into SHEETS_WEBHOOK_URL in server/.env.
 *  4. After editing this script later: Deploy → Manage deployments → Edit → Version: New version
 *     (the /exec URL stays the same).
 *
 * The server POSTs { secret, rows: [...] }. One row per lead, matched on Lead ID:
 * existing rows are updated in place, new leads are appended.
 */

var SHEET_NAME = 'Diwali Leads';

// [header, field key from the server, keep-as-text?]
var COLUMNS = [
  ['Lead ID', 'leadId', true],
  ['Registered At (IST)', 'registeredAt', true],
  ['Offer', 'offer', true],
  ['Name', 'name', true],
  ['Mobile', 'mobile', true],
  ['Email', 'email', true],
  ['City', 'city', true],
  ['PIN', 'pin', true],
  ['Amount (₹ incl. GST)', 'amount', false],
  ['GST (₹)', 'gst', false],
  ['Payment Status', 'paymentStatus', true],
  ['Razorpay Order ID', 'orderId', true],
  ['Razorpay Payment ID', 'paymentId', true],
  ['Paid At (IST)', 'paidAt', true],
  ['Failure Reason', 'failureReason', true],
  ['Confirmed Via', 'paidVia', true],
  ['Traffic Source', 'source', true],
  ['Last Updated (IST)', 'lastUpdated', true],
];

var STATUS_COLUMN = 11; // 1-based index of "Payment Status"

function doPost(e) {
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var expected = PropertiesService.getScriptProperties().getProperty('SYNC_SECRET');
    if (!expected || body.secret !== expected) {
      return json_({ ok: false, error: 'Unauthorized' });
    }
    // New Year Offer leads carry a `tab`; Diwali payloads never do, so Diwali behaviour is untouched.
    if (body.tab) {
      var nyLock = LockService.getScriptLock();
      nyLock.waitLock(30000);
      try {
        return json_(upsertNewYear_(body));
      } finally {
        nyLock.releaseLock();
      }
    }

    var rows = Array.isArray(body.rows) ? body.rows : [];
    if (rows.length === 0) return json_({ ok: true, inserted: 0, updated: 0 });

    var lock = LockService.getScriptLock();
    lock.waitLock(30000);
    try {
      return json_(upsertRows_(rows));
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}

// Visiting the /exec URL in a browser is a quick health check
function doGet() {
  return json_({ ok: true, service: 'credit-dost-sheets-sync' });
}

function upsertRows_(rows) {
  var sheet = getOrCreateSheet_();
  var lastRow = sheet.getLastRow();

  // Map Lead ID → sheet row number
  var index = {};
  if (lastRow > 1) {
    var ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    for (var i = 0; i < ids.length; i++) {
      if (ids[i][0]) index[String(ids[i][0])] = i + 2;
    }
  }

  var inserted = 0;
  var updated = 0;
  var appendValues = [];

  rows.forEach(function (row) {
    if (!row || !row.leadId) return;
    var values = COLUMNS.map(function (c) {
      var v = row[c[1]];
      return v === null || v === undefined ? '' : v;
    });
    var existing = index[String(row.leadId)];
    if (existing) {
      sheet.getRange(existing, 1, 1, COLUMNS.length).setValues([values]);
      updated++;
    } else {
      appendValues.push(values);
      index[String(row.leadId)] = -1; // guard duplicate ids within one batch
      inserted++;
    }
  });

  if (appendValues.length > 0) {
    var start = sheet.getLastRow() + 1;
    sheet.getRange(start, 1, appendValues.length, COLUMNS.length).setValues(appendValues);
  }

  return { ok: true, inserted: inserted, updated: updated };
}

function getOrCreateSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (sheet) {
    ensureHeader_(sheet);
    return sheet;
  }

  sheet = ss.insertSheet(SHEET_NAME);
  var headers = COLUMNS.map(function (c) { return c[0]; });
  writeHeader_(sheet);

  // Text format keeps leading zeros/long IDs intact and stops formulas being evaluated
  var maxRows = sheet.getMaxRows();
  COLUMNS.forEach(function (c, i) {
    if (c[2]) sheet.getRange(2, i + 1, maxRows - 1, 1).setNumberFormat('@');
  });

  // Colour-code Payment Status
  var statusRange = sheet.getRange(2, STATUS_COLUMN, maxRows - 1, 1);
  var rule = function (text, bg, fg) {
    return SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(text).setBackground(bg).setFontColor(fg)
      .setRanges([statusRange]).build();
  };
  sheet.setConditionalFormatRules([
    rule('Paid', '#e8f5e9', '#2e7d32'),
    rule('Payment Failed', '#ffebee', '#c62828'),
    rule('Amount Mismatch - Review', '#ffebee', '#c62828'),
    rule('Payment Started', '#fff8e1', '#b26a00'),
    rule('Registered - Not Paid', '#fff8e1', '#b26a00'),
    rule('Expired (Not Paid)', '#eeeeee', '#616161'),
    rule('Cancelled', '#eeeeee', '#616161'),
  ]);

  sheet.autoResizeColumns(1, headers.length);
  return sheet;
}

// Restores the header row if someone cleared or deleted it (e.g. wiping all rows in the tab).
// If row 1 now holds a lead, a new row is inserted above it so no data is overwritten.
function ensureHeader_(sheet) {
  var first = sheet.getLastRow() > 0 ? String(sheet.getRange(1, 1).getValue()) : '';
  if (first === COLUMNS[0][0]) return;
  if (first !== '') {
    sheet.insertRowBefore(1);
    // The shifted lead row kept the old header styling; reset it to plain
    sheet.getRange(2, 1, 1, COLUMNS.length)
      .setFontWeight('normal').setBackground(null).setFontColor(null);
  }
  writeHeader_(sheet);

  // Deleting rows also drops the plain-text formatting, so re-apply it
  var maxRows = sheet.getMaxRows();
  COLUMNS.forEach(function (c, i) {
    if (c[2]) sheet.getRange(2, i + 1, maxRows - 1, 1).setNumberFormat('@');
  });
}

function writeHeader_(sheet) {
  var headers = COLUMNS.map(function (c) { return c[0]; });
  sheet.getRange(1, 1, 1, headers.length)
    .setValues([headers])
    .setNumberFormat('@')
    .setFontWeight('bold')
    .setBackground('#2c1a66')
    .setFontColor('#ffffff');
  sheet.setFrozenRows(1);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}


/* ===================== New Year Offer =====================
 * Sheet tab "New Year Leads", columns A..R in this order (row 1 = header):
 * Name, Email, Mobile, City/State, Lead ID, Registered At (IST), Offer, PIN, Amount (INR incl. GST), GST,
 * Payment Status, Razorpay Order ID, Razorpay Payment ID, Paid At (IST), Failure Reason, Confirmed Via,
 * Traffic Source, Last Updated (IST).
 * One row per Razorpay Order ID (column L): updated in place when the payment status changes.
 */
var NY_TAB = 'New Year Leads';
var NY_HEADERS = ['Name', 'Email', 'Mobile', 'City/State', 'Lead ID', 'Registered At (IST)', 'Offer', 'PIN',
  'Amount (\u20b9 incl. GST)', 'GST (\u20b9)', 'Payment Status', 'Razorpay Order ID', 'Razorpay Payment ID',
  'Paid At (IST)', 'Failure Reason', 'Confirmed Via', 'Traffic Source', 'Last Updated (IST)'];
var NY_ORDER_ID_COL = 12; // column L
var NY_TEXT_COLS = [1, 2, 3, 4, 5, 6, 7, 8, 11, 12, 13, 14, 15, 16, 17, 18]; // all except the two amounts

function upsertNewYear_(body) {
  if (body.tab !== NY_TAB) return { ok: false, error: 'Unknown tab' };
  if (!body.orderId || !Array.isArray(body.values) || body.values.length !== NY_HEADERS.length) {
    return { ok: false, error: 'Bad payload' };
  }
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(NY_TAB);
  if (!sheet) {
    sheet = ss.insertSheet(NY_TAB);
    sheet.getRange(1, 1, 1, NY_HEADERS.length).setValues([NY_HEADERS]).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }

  var row = 0;
  var last = sheet.getLastRow();
  if (last > 1) {
    var ids = sheet.getRange(2, NY_ORDER_ID_COL, last - 1, 1).getValues();
    for (var i = ids.length - 1; i >= 0; i--) {
      if (String(ids[i][0]) === String(body.orderId)) { row = i + 2; break; }
    }
  }
  var isNew = !row;
  if (isNew) row = Math.max(last, 1) + 1;

  // Keep mobile, ids and timestamps as plain text so Sheets does not reformat them.
  NY_TEXT_COLS.forEach(function (c) { sheet.getRange(row, c).setNumberFormat('@'); });
  sheet.getRange(row, 1, 1, NY_HEADERS.length).setValues([body.values]);
  return { ok: true, row: row, inserted: isNew ? 1 : 0, updated: isNew ? 0 : 1 };
}

/** Optional: run once from the editor to check the New Year wiring, then delete the TEST row it adds. */
function testNewYearRow() {
  var v = ['Test User', 't@example.com', '9999999999', 'Delhi', 'CD2027-TEST01', '2026-12-19 10:00:00',
    'New Year 2027', '', 1180, 180, 'Payment Started', 'order_TEST', '', '', '', 'Checkout', 'Direct', '2026-12-19 10:00:00'];
  Logger.log(JSON.stringify(upsertNewYear_({ tab: NY_TAB, orderId: 'order_TEST', values: v })));
}
