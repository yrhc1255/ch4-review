/**
 * 第4章複習站（4-1～4-3、4-3～4-4）：成績收集
 * 依照網頁送來的 unit，寫入不同分頁
 * 每位學生提交「總結性評量」時，新增一列：
 *   提交時間｜班級｜座號｜姓名｜總評量分數｜學習分數
 *
 * 使用方式：
 * 1. 到 script.google.com 新增專案（或從試算表「擴充功能」→「Apps Script」）。
 * 2. 把這整份程式碼貼上（取代原本的內容），確認 SPREADSHEET_ID 是你的試算表 → 儲存。
 * 3. 右上角「部署」→「新增部署作業」→ 類型選「網頁應用程式」：
 *      執行身分：我
 *      誰可以存取：所有人
 *    → 部署 → 第一次會要求授權，按「允許」。
 * 4. 複製產生的「網頁應用程式網址」（結尾是 /exec），
 *    貼到 10_589.html 裡的 WEB_APP_URL。
 */
const SPREADSHEET_ID = '1WRM9eODqB-LZAhqpJYy493tHsuRY6yBywAWTsECLJN4'; // 翰林自然 4-1～4-3 複習站成績
const SHEETS = { '4-1～4-3': '4-1～4-3成績', '4-3～4-4': '4-3～4-4成績' };
const HEADER = ['提交時間', '班級', '座號', '姓名', '總評量分數', '學習分數'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);               // 全班同時提交時，避免資料互相覆蓋
  try {
    const d = JSON.parse(e.postData.contents);
    const sh = getSheet_(SHEETS[d.unit] || SHEETS['4-1～4-3']);
    sh.appendRow([
      new Date(),
      d.className || '',
      d.seatNo || '',
      d.studentName || '',
      d.score,
      d.learningScore
    ]);
    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}

function getSheet_(name) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(HEADER);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADER.length).setFontWeight('bold');
  }
  return sh;
}

/** 在 Apps Script 編輯器中手動執行一次，可測試試算表是否能寫入。 */
function testWrite() {
  doPost({ postData: { contents: JSON.stringify({
    className: '測試', seatNo: 0, studentName: '測試學生', score: 100, learningScore: 95
  }) } });
}
