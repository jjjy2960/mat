# v20 내보내기 전수 검사기: python3 -I tests/chk_allx.py <폴더>  (폴더/list.json = 파일 목록)
# 1) xlsx: tools/xlsx_strict.py 검사 + openpyxl로 값 확인 + LibreOffice로 실제 열기
# 2) csv: BOM, UTF-8, 수식 막기
import sys,os,json,csv,io,subprocess,shutil,tempfile,datetime,importlib.util,re
D=sys.argv[1];files=json.load(open(os.path.join(D,'list.json'),encoding='utf-8'))
spec=importlib.util.spec_from_file_location('xs',os.path.join(os.path.dirname(__file__),'..','tools','xlsx_strict.py'))
src=open(spec.origin,encoding='utf-8').read().split('\nbad=0')[0];xs={};exec(compile(src,spec.origin,'exec'),xs)
import openpyxl
INJ=['=SUM(A1)+1','+82 10 1234','@멘션 철','＝전각수식']
fail=0;rows=[]
def note(f,ok,msg):
    global fail
    if not ok:fail+=1
    rows.append(('ok ' if ok else '문제')+'  '+os.path.basename(f)+'  '+msg)
xl=[f for f in files if f.endswith('.xlsx')]
for f in xl:
    E=xs['check'](f)
    try:
        wb=openpyxl.load_workbook(f)
    except Exception as e:
        note(f,False,'openpyxl 못 엶 '+str(e)[:100]);continue
    vals=[];forms=[];dates=[];heads=set()
    for ws in wb.worksheets:
        for r in ws.iter_rows():
            for c in r:
                v=c.value
                if v is None:continue
                if c.data_type=='f':forms.append(f'{ws.title}!{c.coordinate}={str(v)[:30]}')
                if isinstance(v,(datetime.datetime,datetime.date)):dates.append(f'{ws.title}!{c.coordinate}')
                vals.append(v)
                if isinstance(v,str)and len(v)<20:heads.add(v.strip())
    S=[v for v in vals if isinstance(v,str)]
    msgs=[];ok=not E
    if E:msgs.append('엄격검사 '+'; '.join(E[:4]))
    bad_forms=[x for x in forms if any(k in x for k in ['SUM(A1)','82 10','멘션','전각'])]
    if bad_forms:ok=False;msgs.append('사용자 글자가 수식으로 '+','.join(bad_forms[:3]))
    if forms and not bad_forms:msgs.append(f'수식 칸 {len(forms)}개(앱이 만든 것)')
    for k in ['1-2','3-4']:
        if any(k==s for s in S):msgs.append(f'"{k}" 글자 그대로')
    if dates:msgs.append(f'날짜 칸 {len(dates)}개')
    has=lambda h:any(h in x for x in heads)
    for h,want in [('등록번호','00123'),('상자','0012')]:
        if has(h):
            if any(s==want or s.endswith(' '+want) or s.startswith(want) for s in S):msgs.append(f'{want} 보존')
            elif any(v in (int(want),float(want)) for v in vals if isinstance(v,(int,float))):ok=False;msgs.append(f'{want}이 숫자 {int(want)}로 바뀜(앞자리 0 사라짐)')
            else:msgs.append(f'{h} 열은 있으나 {want} 못 찾음')
    inj=[k for k in INJ if any(k in s for s in S)]
    msgs.append(f'수식모양 제목 {len(inj)}/{len(INJ)} 글자로')
    if any('📁' in s for s in S):msgs.append('이모지 보존')
    long=[s for s in S if len(s)>30000]
    if long:msgs.append(f'긴 글 {max(len(s) for s in long)}자')
    note(f,ok,' · '.join(msgs))
# LibreOffice로 실제 열기 (csv로 변환이 되면 열린 것)
if xl:
    import shutil,pathlib
    # v38: 맥·윈도는 soffice가 PATH에 없음 → SOFFICE 환경 변수, PATH, 표준 설치 위치 순으로 찾음
    so=os.environ.get('SOFFICE') or shutil.which('soffice') or shutil.which('libreoffice') or next((c for c in ['/Applications/LibreOffice.app/Contents/MacOS/soffice',r'C:\Program Files\LibreOffice\program\soffice.exe',r'C:\Program Files (x86)\LibreOffice\program\soffice.exe'] if os.path.exists(c)),None)
    td=tempfile.mkdtemp();prof=pathlib.Path(tempfile.mkdtemp()).as_uri()
    try:
        if not so:raise FileNotFoundError('LibreOffice(soffice)를 찾지 못함 — 설치하거나 SOFFICE 환경 변수로 지정')
        r=subprocess.run([so,'-env:UserInstallation='+prof,'--headless','--convert-to','csv:Text - txt - csv (StarCalc):44,34,76','--outdir',td]+xl,capture_output=True,text=True,timeout=400)
    except Exception as e:
        rows.append('문제  LibreOffice 실행 실패 '+str(e)[:80]);fail+=1
    else:
        for f in xl:
            o=os.path.join(td,os.path.splitext(os.path.basename(f))[0]+'.csv')
            if not os.path.exists(o) or os.path.getsize(o)==0:note(f,False,'LibreOffice가 열지 못함')
        rows.append(f'LibreOffice 열기 {sum(os.path.exists(os.path.join(td,os.path.splitext(os.path.basename(f))[0]+".csv")) for f in xl)}/{len(xl)}')
for f in [f for f in files if f.endswith('.csv')]:
    b=open(f,'rb').read();msgs=[];ok=True
    if not b.startswith(b'\xef\xbb\xbf'):ok=False;msgs.append('BOM 없음(엑셀에서 한글 깨짐)')
    try:t=b.decode('utf-8-sig')
    except Exception as e:ok=False;note(f,False,'UTF-8 아님');continue
    R=list(csv.reader(io.StringIO(t)));cells=[c for r in R for c in r]
    for k in INJ+['-5 사이','\n줄바꿈']:
        hit=[c for c in cells if k in c]
        if hit and not all(c.startswith("'") for c in hit):ok=False;msgs.append(f'수식 막기 빠짐 {k!r}')
    w={len(r) for r in R if r};
    if len(w)>1:msgs.append(f'줄마다 칸 수 다름 {sorted(w)[:5]}')
    msgs.append(f'{len(R)}줄')
    note(f,ok,' · '.join(msgs))
print('\n'.join(rows));print(f'파일 {len(files)}개 · 문제 {fail}개')
sys.exit(1 if fail else 0)
