# t_outsplit.js 가 만든 엑셀 검사: 부서 시트 합 = 전체, 시트마다 한 부서,
# 연번: [전체]는 1부터 차례로, 부서 시트는 같은 철이 [전체]와 같은 번호(v38: 시트마다 따로 매기면 같은 철이 번호가 달라짐)
import openpyxl,sys
wb=openpyxl.load_workbook(sys.argv[1]);bad=0;tot=0;total=-1;full={}
for ws in wb.worksheets:
    rows=[r for r in list(ws.iter_rows(values_only=True))[5:] if isinstance(r[0],int)]
    if ws.title=='전체':
        total=len(rows);full={r[0]:r[1:] for r in rows}
        if [r[0] for r in rows]!=list(range(1,len(rows)+1)):bad+=1;print('연번 어긋남(전체)')
        continue
    tot+=len(rows)
    if any(full.get(r[0])!=r[1:] for r in rows):bad+=1;print('연번 어긋남: 전체 시트와 다른 번호',ws.title)
    if [r[0] for r in rows]!=sorted(r[0] for r in rows):bad+=1;print('연번 순서 어긋남',ws.title)
    if len({r[6] for r in rows})!=1:bad+=1;print('부서 섞임',ws.title)
if wb.sheetnames[0]!='전체' or tot!=total:bad+=1;print('시트 합 어긋남')
print('시트',len(wb.sheetnames),'전체',total,'부서 시트 합',tot,'오류' if bad else '정상')
if bad:print('Error: 부서별 시트 검사 실패',bad)
