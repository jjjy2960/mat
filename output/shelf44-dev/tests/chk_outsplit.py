# t_outsplit.js 가 만든 엑셀 검사: 부서 시트 합 = 전체, 시트마다 한 부서, 연번 1부터
import openpyxl,sys
wb=openpyxl.load_workbook(sys.argv[1]);bad=0;tot=0
for ws in wb.worksheets:
    rows=[r for r in list(ws.iter_rows(values_only=True))[5:] if isinstance(r[0],int)]
    if [r[0] for r in rows]!=list(range(1,len(rows)+1)):bad+=1;print('연번 어긋남',ws.title)
    if ws.title=='전체':total=len(rows);continue
    tot+=len(rows)
    if len({r[6] for r in rows})!=1:bad+=1;print('부서 섞임',ws.title)
if wb.sheetnames[0]!='전체' or tot!=total:bad+=1
print('시트',len(wb.sheetnames),'전체',total,'부서 시트 합',tot,'오류' if bad else '정상')
