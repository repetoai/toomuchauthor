/**
 * 「쓰다보니 작가가 너무 많아」 응원·박수 저장 + 어드민용 Apps Script
 *
 * 설치
 *  1. 구글 시트 → 확장 프로그램 → Apps Script → 이 코드 붙여넣기
 *  2. 아래 ADMIN_KEY를 원하는 비밀번호로 바꾸고 저장
 *  3. 배포 → 새 배포 → 웹 앱 (실행: 나 / 액세스: 모든 사용자) → 웹 앱 URL 복사
 *  4. index.html 과 admin.html 의 API_URL 에 URL 붙여넣기
 *  ※ 코드를 고친 뒤에는 배포 → 배포 관리 → 새 버전으로 다시 배포해야 반영됩니다.
 *
 * 시트 구성 (자동 생성)
 *  - claps    : B1 = 박수 누적 수
 *  - messages : A 날짜 | B 이름 | C 내용 | D 숨김 (값이 있으면 사이트에서 안 보임)
 */
var ADMIN_KEY = 'gyeongsu2026';   // ← 어드민 비밀번호. 꼭 바꾸세요.

function doGet(e) {
  var p = (e && e.parameter) || {};
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var lock = LockService.getScriptLock();
  lock.tryLock(5000);
  try {
    var claps = ss.getSheetByName('claps') || ss.insertSheet('claps');
    var msgs = ss.getSheetByName('messages') || ss.insertSheet('messages');
    if (claps.getLastRow() === 0) claps.appendRow(['박수', 0]);
    if (msgs.getLastRow() === 0) msgs.appendRow(['날짜', '이름', '내용', '숨김']);

    var isAdmin = p.key && p.key === ADMIN_KEY;

    // ---- 공개 동작 ----
    if (p.action === 'clap') {
      var n = Math.min(50, Math.max(1, parseInt(p.n || '1', 10) || 1));
      var cell = claps.getRange('B1');
      cell.setValue((Number(cell.getValue()) || 0) + n);
    }
    if (p.action === 'msg' && p.t) {
      var text = String(p.t).replace(/\s+/g, ' ').trim().slice(0, 60);
      var name = String(p.name || '').trim().slice(0, 10);
      if (text) msgs.appendRow([new Date(), name, text, '']);
    }

    // ---- 어드민 동작 ----
    if (p.action === 'admin_check') return json({ ok: !!isAdmin });
    if (p.action === 'hide' || p.action === 'unhide' || p.action === 'reset_claps' || p.action === 'admin_list') {
      if (!isAdmin) return json({ error: 'unauthorized' });
      if (p.action === 'hide' || p.action === 'unhide') {
        var row = parseInt(p.row, 10);
        if (row >= 2 && row <= msgs.getLastRow()) msgs.getRange(row, 4).setValue(p.action === 'hide' ? 'x' : '');
      }
      if (p.action === 'reset_claps') claps.getRange('B1').setValue(0);
    }

    var total = Number(claps.getRange('B1').getValue()) || 0;
    var last = msgs.getLastRow();
    var rows = last > 1 ? msgs.getRange(2, 1, last - 1, 4).getValues() : [];

    if (p.action === 'admin_list' || (isAdmin && (p.action === 'hide' || p.action === 'unhide' || p.action === 'reset_claps'))) {
      var all = rows.map(function (r, i) {
        return { row: i + 2, d: fmt(r[0], 'yyyy.M.d HH:mm'), n: String(r[1]), t: String(r[2]), hidden: !!String(r[3]).trim() };
      }).reverse();
      return json({ claps: total, msgs: all });
    }

    var out = rows
      .filter(function (r) { return r[2] && !String(r[3]).trim(); })
      .slice(-100).reverse()
      .map(function (r) { return { d: fmt(r[0], 'M.d'), n: String(r[1]), t: String(r[2]) }; });
    return json({ claps: total, msgs: out });
  } finally {
    lock.releaseLock();
  }
}

function fmt(d, pattern) {
  try { return Utilities.formatDate(new Date(d), 'Asia/Seoul', pattern); } catch (e) { return ''; }
}
function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
