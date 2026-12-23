/**
 * Saves changes from the checklist page into this spreadsheet.
 * The page reads the sheet by itself; this script is only for writing.
 * Setup steps are in README.md. Needs a script property called PASSCODE.
 *
 * @OnlyCurrentDoc
 */

const SHEET_ID = 0; // the gid of the first tab
const COLUMNS = 5;  // Item, Kieran, Jon, Notes, ID

/**
 * Body: { passcode, changes }. Each change is { type: 'tick', id, person, done }, where person is
 * 0 for the first tick column, { type: 'save', id, item, notes } or { type: 'delete', id }.
 * Rows are matched by ID, so they can be moved in the sheet.
 */
function doPost(e) {
  try {
    const passcode = PropertiesService.getScriptProperties().getProperty('PASSCODE');
    const request = JSON.parse(e.postData.contents);
    if (!passcode) return reply_({ error: 'PASSCODE is not set in the script properties' });
    if (request.passcode !== passcode) return reply_({ error: 'passcode' });
    applyChanges_(request.changes);
    return reply_({ ok: true });
  } catch (error) {
    return reply_({ error: error.message });
  }
}

function reply_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

function applyChanges_(changes) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets().find(s => s.getSheetId() === SHEET_ID);
    changes.forEach(change => {
      const row = findRow_(sheet, change.id);
      if (change.type === 'save') saveItem_(sheet, row, change);
      else if (change.type === 'delete' && row) sheet.deleteRow(row);
      else if (change.type === 'tick' && row && (change.person === 0 || change.person === 1)) {
        sheet.getRange(row, 2 + change.person).setValue(change.done === true);
      }
    });
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
}

function findRow_(sheet, id) {
  const count = sheet.getLastRow() - 1;
  if (count < 1) return 0;
  const index = sheet.getRange(2, 1, count, COLUMNS).getValues().findIndex(row => rowId_(row) === id);
  return index < 0 ? 0 : index + 2;
}

/** Rows typed straight into the sheet have no ID, so use their text. Must match rowId in index.html. */
function rowId_(row) {
  return String(row[4]) || 'row:' + String(row[0]).trim();
}

/** Updates the text of an item without touching anyone's ticks, or adds a new row. */
function saveItem_(sheet, existingRow, change) {
  // The leading apostrophe makes Sheets store text as typed, never as a formula or date.
  const text = value => "'" + String(value || '').slice(0, 2000);
  const row = existingRow || sheet.getLastRow() + 1;
  if (row > sheet.getMaxRows()) sheet.insertRowAfter(sheet.getMaxRows());
  if (!existingRow) sheet.getRange(row, 2, 1, 2).insertCheckboxes();
  sheet.getRange(row, 1).setValue(text(change.item));
  sheet.getRange(row, 4, 1, 2).setValues([[text(change.notes), text(change.id)]]);
}
