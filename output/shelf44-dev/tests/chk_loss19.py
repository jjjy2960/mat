import sys,json,openpyxl,re
import shutil,tempfile;_t=tempfile.mktemp(suffix='.xlsx');shutil.copy(sys.argv[1],_t)
wb=openpyxl.load_workbook(_t);L=json.loads(sys.argv[2])
rows=[];hdr=None
for ws in wb.worksheets:
    for r in ws.iter_rows(values_only=True):
        cells=['' if v is None else str(v) for v in r]
        if hdr is None and any('제목' in c for c in cells):hdr=cells;ti=next(i for i,c in enumerate(cells) if '제목' in c);continue
        if hdr and any(cells):rows.append(cells)
titles=[r[ti] if ti<len(r) else '' for r in rows] if hdr else []
datarows=[t for t in titles if t.strip()]
norm=lambda s:re.sub(r'\s*\(\d+\)$','',s.strip())
have={}
for t in datarows:have[norm(t)]=have.get(norm(t),0)+1
want={}
for x in L:want[x['title'].strip()]=want.get(x['title'].strip(),0)+1
missing=[t for t,n in want.items() if have.get(t,0)<n]
print(json.dumps({'hdr':bool(hdr),'rows':len(datarows),'live':len(L),'missing':missing,'extra':max(0,len(datarows)-len(L)),'deleted':have.get('누락A2',0)>0},ensure_ascii=False))
