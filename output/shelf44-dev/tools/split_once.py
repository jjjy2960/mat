# 한 번만 쓴 스크립트: 수정본 12-15R4 단일 HTML을 src/ 조각으로 나눔 (기록용으로 보관)
# 사용: python3 split_once.py Shelf44.html ../src
import os, re, sys
src, out = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
H = s.split('\n'); assert H[-1] == ''; H = H[:-1]
def find(pred, start=0):
    for i in range(start, len(H)):
        if pred(H[i]): return i
    raise SystemExit('not found')
css0 = find(lambda l: l == '<style>'); css1 = find(lambda l: l == '</style>', css0)
font = find(lambda l: l.startswith("</style><script>try{const f=new FontFace("))
x0 = find(lambda l: l.startswith('var DO_NOT_EXPORT_CODEPAGE')) - 1
x1 = find(lambda l: l == '</script>', x0)
e0 = find(lambda l: l == '<script>', x1) + 1; e1 = find(lambda l: l == '</script>', e0)
a0 = find(lambda l: l == '<script>', e1) + 1; a1 = len(H) - 1 - H[::-1].index('</script>')
assert H[x0] == '' or True
# 앱 스크립트 조각 나누기
A = H[a0:a1]
cuts = [0]
for i, l in enumerate(A):
    if re.match(r'/\* ={4,}', l) or re.match(r'/\* -{16}', l): cuts.append(i)
mods = ['const TermsP=(()=>{', 'const WorkP=(()=>{', 'const UndoP=(()=>{', 'const ReportsP=(()=>{', 'const MapP=(()=>{', 'const AccessQ=(()=>{', 'const WindowQ=(()=>{']
for m in mods: cuts.append(A.index(m))
for m in ['/* Local display preferences and navigation */', '/* Preserve multi-line input from spreadsheet cells as plain text. */']:
    cuts.append(A.index(m))
cuts.append(next(i for i, l in enumerate(A) if l.startswith('// 쓰기 전용 OOXML')))
cuts.append(next(i for i, l in enumerate(A) if l.startswith('// Large edits use a second')))
cuts.append(next(i for i, l in enumerate(A) if l.startswith('// Keep each exported part readable')))
cuts = sorted(set(cuts))
names = ['core-state-bus', 'app-header', 'state', 'storage-idb', 'autosave-file', 'store-helpers', 'ui-common', 'temp-ids', 'items',
 'survey-open', 'workfile-merge', 'checks', 'header-banner', 'tabs', 'data-format', 'data-safety', 'shared-folder-merge', 'surveys',
 'global-search', 'design-prefs', 'start', 'shelves-rules', 'labels', 'input', 'suggest', 'tidy', 'names-dict', 'dept-merge', 'review-flow',
 'output', 'daily-report', 'retention-due', 'sorted-export', 'forms', 'ledger-check', 'ledger-one-by-one', 'check-helpers', 'find-place',
 'pair-missing', 'compare-past', 'stack-map', 'moves', 'boxes', 'sample-audit', 'boot', 'prefs-nav', 'paste-cells', 'ooxml-writer',
 'terms', 'work-panel', 'undo', 'reports', 'map', 'access-lock', 'window-lock', 'batch-journal', 'delta-export']
assert len(names) == len(cuts), (len(names), len(cuts))
os.makedirs(out + '/app', exist_ok=True); os.makedirs(out + '/vendor', exist_ok=True); os.makedirs(out + '/styles', exist_ok=True)
w = lambda p, lines: open(out + '/' + p, 'w', encoding='utf-8').write(''.join(x + '\n' for x in lines))
inc = []
for k, (c, n) in enumerate(zip(cuts, names)):
    e = cuts[k + 1] if k + 1 < len(cuts) else len(A)
    p = f'app/{k:02d}-{n}.js'; w(p, A[c:e]); inc.append(f'<!--#include {p}-->')
w('styles/base.css', H[css0 + 1:css1])
w('vendor/font-pretendard.html', [H[font]])
w('vendor/xlsx.full.min.js', H[x0:x1])
w('vendor/exceljs.min.js', H[e0:e1])
shell = H[:css0 + 1] + ['<!--#include styles/base.css-->'] + H[css1:font] + ['<!--#include vendor/font-pretendard.html-->'] + H[font + 1:x0] \
    + ['<!--#include vendor/xlsx.full.min.js-->'] + H[x1:e0] + ['<!--#include vendor/exceljs.min.js-->'] + H[e1:a0] + inc + H[a1:]
w('shell.html', shell)
print('pieces', len(inc), 'shell lines', len(shell))
