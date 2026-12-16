# 엑셀이 "복구" 창을 띄우는 흔한 원인을 엄격히 검사 (openpyxl은 너그러워서 못 잡음)
# 사용: python3 tools/xlsx_strict.py a.xlsx [b.xlsx ...]  → 문제 있으면 종료코드 1
import sys,zipfile,re
import xml.etree.ElementTree as ET
NS='{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
def col2n(c):
    n=0
    for ch in c:n=n*26+ord(ch)-64
    return n
def check(p):
    E=[];z=zipfile.ZipFile(p)
    if z.testzip():E.append('zip 손상')
    names=z.namelist()
    if len(names)!=len(set(names)):E.append('zip 안 중복 이름')
    if names[0]!='[Content_Types].xml' and '[Content_Types].xml' not in names:E.append('[Content_Types].xml 없음')
    X={}
    for n in names:
        if n.endswith('.xml') or n.endswith('.rels'):
            b=z.read(n)
            try:X[n]=ET.fromstring(b)
            except Exception as e:E.append(n+' XML 깨짐: '+str(e)[:80]);continue
            t=b.decode('utf-8','replace')
            if re.search(r'[\x00-\x08\x0b\x0c\x0e-\x1f￾￿]',t):E.append(n+' 제어 문자')
    ct=X.get('[Content_Types].xml')
    if ct is not None:
        ov={o.get('PartName') for o in ct if o.tag.endswith('Override')};df={o.get('Extension') for o in ct if o.tag.endswith('Default')}
        for n in names:
            if n=='[Content_Types].xml':continue
            if n.endswith('/'):continue
            if '/'+n not in ov and n.rsplit('.',1)[-1] not in df:E.append('Content_Types에 없는 부분 '+n)
        for o in ov:
            if o[1:] not in names:E.append('Content_Types가 없는 파일을 가리킴 '+o)
    for n,r in X.items():
        if n.endswith('.rels'):
            base=n.replace('_rels/','').rsplit('.rels',1)[0];d=base.rsplit('/',1)[0] if '/' in base else ''
            for rel in r:
                if rel.get('TargetMode')=='External':continue
                t=rel.get('Target');q=t[1:] if t.startswith('/') else ((d+'/' if d else '')+t)
                parts=[]
                for s in q.split('/'):
                    if s=='..':parts.pop()
                    elif s!='.':parts.append(s)
                if '/'.join(parts) not in names:E.append(n+' → 없는 대상 '+t)
    wb=X.get('xl/workbook.xml')
    if wb is None:E.append('workbook.xml 없음');return E
    seen=set()
    for s in wb.iter(NS+'sheet'):
        nm=s.get('name') or ''
        if not nm or len(nm)>31 or re.search(r'[\[\]:*?/\\]',nm) or nm[0]=="'" or nm[-1]=="'":E.append('시트 이름 규칙 위반 "%s"'%nm)
        if nm.lower() in seen:E.append('시트 이름 중복 "%s"'%nm)
        seen.add(nm.lower())
    st=X.get('xl/styles.xml');nxf=None
    if st is not None:
        cx=st.find(NS+'cellXfs');nxf=len(cx) if cx is not None else 0
        for tag in ('fonts','fills','borders','cellXfs','cellStyleXfs','numFmts','dxfs'):
            el=st.find(NS+tag)
            if el is not None and el.get('count') and int(el.get('count'))!=len(el):E.append('styles %s count %s≠%d'%(tag,el.get('count'),len(el)))
        nf=len(st.find(NS+'fonts')) if st.find(NS+'fonts') is not None else 0
        if cx is not None:
            for x in cx:
                if int(x.get('fontId',0))>=max(nf,1):E.append('cellXfs fontId 범위 밖')
    ss=X.get('xl/sharedStrings.xml');nss=len(ss) if ss is not None else 0
    if ss is not None and ss.get('uniqueCount') and int(ss.get('uniqueCount'))!=nss:E.append('sharedStrings uniqueCount %s≠%d'%(ss.get('uniqueCount'),nss))
    if ss is not None:
        for si in ss:
            if len(''.join(x.text or '' for x in si.iter(NS+'t')))>32767:E.append('공유 문자열 32767자 초과');break
    for n,r in X.items():
        if not n.startswith('xl/worksheets/sheet'):continue
        order=[c.tag.replace(NS,'') for c in r]
        want=['sheetPr','dimension','sheetViews','sheetFormatPr','cols','sheetData','sheetCalcPr','sheetProtection','protectedRanges','scenarios','autoFilter','sortState','dataConsolidate','customSheetViews','mergeCells','phoneticPr','conditionalFormatting','dataValidations','hyperlinks','printOptions','pageMargins','pageSetup','headerFooter','rowBreaks','colBreaks','customProperties','cellWatches','ignoredErrors','smartTags','drawing','legacyDrawing','legacyDrawingHF','picture','oleObjects','controls','webPublishItems','tableParts','extLst']
        idx=[want.index(t) if t in want else -1 for t in order]
        if -1 in idx:E.append(n+' 모르는 요소 '+str([t for t in order if t not in want]))
        elif idx!=sorted(idx):E.append(n+' 요소 순서 위반 '+','.join(order))
        lr=0
        for row in r.iter(NS+'row'):
            rn=int(row.get('r') or lr+1)
            if rn<=lr:E.append(n+' 행 번호 역순 %d'%rn);break
            if rn>1048576:E.append(n+' 행 수 초과')
            lr=rn;lc=0
            for c in row:
                ref=c.get('r')
                if ref:
                    m=re.match(r'^([A-Z]+)(\d+)$',ref)
                    if not m or int(m.group(2))!=rn:E.append(n+' 칸 주소 틀림 '+ref);break
                    cn=col2n(m.group(1))
                    if cn<=lc:E.append(n+' 칸 순서 역순 '+ref);break
                    if cn>16384:E.append(n+' 열 초과 '+ref)
                    lc=cn
                t=c.get('t');v=c.find(NS+'v')
                if c.get('s') and nxf is not None and int(c.get('s'))>=max(nxf,1):E.append(n+' 서식 번호 범위 밖 s=%s %s'%(c.get('s'),ref));break
                if t=='s':
                    if v is None or not (v.text or '').isdigit() or int(v.text)>=nss:E.append(n+' 공유 문자열 번호 틀림 '+str(ref));break
                elif t=='inlineStr':
                    tt=''.join(x.text or '' for x in c.iter(NS+'t'))
                    if len(tt)>32767:E.append(n+' 칸 글자 32767 초과 '+str(ref))
                elif t in (None,'n'):
                    if v is not None and not re.match(r'^-?\d+(\.\d+)?([eE][-+]?\d+)?$',(v.text or '')):E.append(n+' 숫자 칸에 숫자 아님 %s="%s"'%(ref,(v.text or '')[:20]));break
                elif t not in ('b','e','str','d'):E.append(n+' 모르는 칸 종류 '+t)
        mc=r.find(NS+'mergeCells')
        if mc is not None and (len(mc)==0 or (mc.get('count') and int(mc.get('count'))!=len(mc))):E.append(n+' mergeCells 비었거나 count 틀림')
        for cols in r.iter(NS+'col'):
            if int(cols.get('min'))>int(cols.get('max')) or float(cols.get('width',1))>255:E.append(n+' cols 범위/너비 틀림')
    return E
bad=0
for p in sys.argv[1:]:
    try:E=check(p)
    except Exception as e:E=['검사 실패: '+str(e)[:120]]
    print(('문제 %d'%len(E) if E else 'ok')+'  '+p.split('/')[-1]);[print('   -',e) for e in E[:12]];bad+=bool(E)
sys.exit(1 if bad else 0)
