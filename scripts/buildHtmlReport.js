// สร้างรายงาน HTML เรียบง่ายจากไฟล์ result.json (Mocha JSON Reporter)
const fs = require('fs');
const path = require('path');

// รองรับ mochawesome JSON ที่อยู่ในโฟลเดอร์ .jsons
const jsonDir = path.join(__dirname, '..', 'cypress', 'reports', 'html');
let jsonPath = '';
// พยายามหาไฟล์ใน .jsons ก่อน
const jsonsDir = path.join(jsonDir, '.jsons');
if (fs.existsSync(jsonsDir)) {
  const files = fs.readdirSync(jsonsDir).filter(f => f.endsWith('.json'));
  if (files.length) {
    files.sort();
    jsonPath = path.join(jsonsDir, files[files.length - 1]);
  }
}
// ถ้าไม่พบ ใช้ index.json
if (!jsonPath) {
  const idx = path.join(jsonDir, 'index.json');
  if (fs.existsSync(idx)) {
    jsonPath = idx;
  }
}
if (!jsonPath) {
  console.error('ไม่พบไฟล์ mochawesome JSON (ทั้ง .jsons และ index.json)');
  process.exit(1);
}
const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
console.log('อ่านไฟล์ JSON:', jsonPath);

// โครงสร้าง mochawesome: { stats, results:[{suites:[{tests:[]}]}] }
const { stats } = data;

// ดึงทุกเทสจากทุก suite ใน results
const allTests = [];
if (data.results && Array.isArray(data.results)) {
  data.results.forEach(result => {
    if (result.suites && Array.isArray(result.suites)) {
      result.suites.forEach(suite => {
        if (suite.tests && Array.isArray(suite.tests)) {
          allTests.push(...suite.tests);
        }
      });
    }
  });
}

console.log(`พบเทสทั้งหมด ${allTests.length} รายการ`);

const rows = allTests.map(t => ({
  title: t.title || 'ไม่มีชื่อ',
  fullTitle: t.fullTitle || t.title || 'ไม่มีชื่อ',
  state: t.state || 'unknown',
  duration: t.duration || 0,
  err: t.err && t.err.message ? t.err.message : ''
}));

const html = `<!DOCTYPE html><html lang="th"><head><meta charset="utf-8" />
<title>ผลการทดสอบ Cypress (พื้นฐาน)</title>
<style>
  body { font-family: Arial, sans-serif; background:#fafafa; margin:32px; color:#222; }
  h1 { margin-top:0; }
  .summary { display:flex; gap:16px; flex-wrap:wrap; margin:16px 0; }
  .card { background:#fff; padding:12px 16px; border-radius:8px; box-shadow:0 2px 4px rgba(0,0,0,.08); min-width:140px; }
  .passed { color:#0a7f00; }
  .failed { color:#c40000; }
  table { width:100%; border-collapse:collapse; margin-top:12px; }
  th, td { border:1px solid #ddd; padding:8px 10px; font-size:14px; }
  th { background:#2d6cdf; color:#fff; text-align:left; }
  tr:nth-child(even) { background:#f0f6ff; }
  .state-passed { background:#e9f9ec; }
  .state-failed { background:#ffecec; }
  .err { color:#c40000; font-size:12px; margin-top:4px; white-space:pre-wrap; }
  footer { margin-top:32px; font-size:12px; color:#666; }
</style></head><body>
<h1>ผลการทดสอบ Cypress (แบบพื้นฐาน)</h1>
<p>สร้างเพื่อแสดงผลลัพธ์การรันเทสอย่างเรียบง่าย อ่านง่าย ใช้ตรวจสอบสถานะโดยรวมของชุดเทส.</p>
<div class="summary">
  <div class="card"><strong>ทั้งหมด:</strong> ${stats.tests}</div>
  <div class="card passed"><strong>ผ่าน:</strong> ${stats.passes}</div>
  <div class="card failed"><strong>ไม่ผ่าน:</strong> ${stats.failures}</div>
  <div class="card"><strong>Skipped:</strong> ${stats.skipped}</div>
  <div class="card"><strong>ระยะเวลา:</strong> ${stats.duration} ms</div>
</div>
<table><thead><tr><th>ชื่อเทส</th><th>สถานะ</th><th>เวลา (ms)</th><th>รายละเอียด</th></tr></thead><tbody>
${rows.map(r => `<tr class="state-${r.state}"><td title="${r.fullTitle}">${r.title}</td><td>${r.state}</td><td>${r.duration}</td><td>${r.err ? `<div class='err'>${r.err}</div>` : ''}</td></tr>`).join('')}
</tbody></table>
<footer>สร้างเมื่อ: ${new Date().toLocaleString('th-TH')} | เครื่องมือ: Custom minimal HTML reporter</footer>
</body></html>`;

const outDir = path.join(__dirname, '..', 'cypress', 'reports', 'html');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
const outPath = path.join(outDir, 'basic-report.html');
fs.writeFileSync(outPath, html, 'utf8');
console.log('สร้างรายงาน HTML แล้วที่', outPath);
