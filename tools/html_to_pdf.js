// HTML → A4 PDF (인쇄 CSS 그대로). node tools/html_to_pdf.js 입력.html 출력.pdf
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const [inp, out] = process.argv.slice(2);
  if (!inp || !out) { console.error('쓰는 법: node tools/html_to_pdf.js 입력.html 출력.pdf'); process.exit(1); }
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://' + path.resolve(inp));
  await p.waitForTimeout(300);
  await p.pdf({ path: out, format: 'A4', printBackground: true, preferCSSPageSize: true });
  await b.close();
})();
