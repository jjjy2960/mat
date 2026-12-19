# v50 시험용 대장: 지난 결과 칸 2회분(2024·2025) + 이번에 쓸 빈 결과 칸
import openpyxl,sys
out=sys.argv[1]
wb=openpyxl.Workbook();ws=wb.active;ws.title='대장'
H=['연번','서가번호','부서명','제목','생산연도','보존기간']+['점검결과','실제 서가번호','점검일시']*3
ws.append(H)
R=[('없음','없음'),('있음','없음'),('없음','있음'),('있음','있음'),('없음','없음'),('있음','있음')]
for i,(a,b) in enumerate(R,1):
  ws.append([i,'01-01','기획과',f'연속 시험 철 {i}',2018,'5',a,None,'2024-11-01 10:00',b,None,'2025-11-01 10:00',None,None,None])
wb.save(out)
