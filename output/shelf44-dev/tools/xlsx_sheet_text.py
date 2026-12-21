# 엑셀 파일에서 이름이 같은 시트의 글자를 모두 꺼내 한 줄에 하나씩 찍습니다(시험용). 사용: python3 xlsx_sheet_text.py 파일.xlsx "서가 현황"
import sys, zipfile, re, html
z = zipfile.ZipFile(sys.argv[1]); want = sys.argv[2]
wb = z.read('xl/workbook.xml').decode()
rels = z.read('xl/_rels/workbook.xml.rels').decode()
rid = None
for m in re.finditer(r'<sheet\b[^>]*>', wb):
    t = m.group(0)
    n = re.search(r'name="([^"]*)"', t); r = re.search(r'r:id="([^"]*)"', t)
    if n and r and html.unescape(n.group(1)) == want: rid = r.group(1)
if not rid: print('NO_SHEET'); sys.exit(2)
tgt = None
for m in re.finditer(r'<Relationship\b[^>]*>', rels):
    t = m.group(0)
    if 'Id="%s"' % rid in t: tgt = re.search(r'Target="([^"]*)"', t).group(1)
tgt = tgt.lstrip('/'); tgt = tgt if tgt.startswith('xl/') else 'xl/' + tgt
sx = z.read(tgt).decode()
ss = []
if 'xl/sharedStrings.xml' in z.namelist():
    for si in re.findall(r'<si>(.*?)</si>', z.read('xl/sharedStrings.xml').decode(), re.S):
        ss.append(html.unescape(''.join(re.findall(r'<t[^>]*>(.*?)</t>', si, re.S))))
for c in re.findall(r'<c\b([^>]*)>(.*?)</c>', sx, re.S):
    a, body = c
    if 't="s"' in a:
        v = re.search(r'<v>(\d+)</v>', body)
        if v: print(ss[int(v.group(1))])
    else:
        ts = re.findall(r'<t[^>]*>(.*?)</t>', body, re.S)
        if ts: print(html.unescape(''.join(ts)))
        else:
            v = re.search(r'<v>(.*?)</v>', body)
            if v: print(v.group(1))
