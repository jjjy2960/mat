# CSV와 같은 판 엑셀의 데이터 줄을 비교: python3 chk_csv.py 파일.csv 파일.xlsx [시트번호]
import csv,sys,openpyxl
c,x=sys.argv[1],sys.argv[2];si=int(sys.argv[3]) if len(sys.argv)>3 else 0
raw=open(c,'rb').read();bom=raw.startswith(b'\xef\xbb\xbf');crlf=b'\r\n' in raw
rows=list(csv.reader(open(c,encoding='utf-8-sig',newline='')))
head,data=rows[0],rows[1:]
ws=openpyxl.load_workbook(x,data_only=True).worksheets[si]
xs=[[v for v in r] for r in ws.iter_rows(values_only=True)]
xs=xs[len(xs)-len(data):]
def n(v):
  if v is None:return ''
  if isinstance(v,float) and v.is_integer():v=int(v)
  if hasattr(v,'strftime'):return v.strftime('%Y-%m-%d')
  return str(v)
bad=0;guard=0
for i,(a,b) in enumerate(zip(data,xs)):
  b=[n(v) for v in b][:len(a)]
  a2=[s[1:] if s[:1]=="'" and s[1:2] in '=+@-\t\r' else s for s in a]
  a2=[s[2:-1] if s[:2]=='="' and s[-1:]=='"' else s for s in a2]  # v58: 엑셀에서 날짜로 바뀌지 않게 ="02-53" 꼴로 쓴 칸
  guard+=sum(1 for s in a if s[:1]=="'")
  if a2!=b:
    bad+=1
    if bad<4:print('DIFF row',i+1,[(p,q) for p,q in zip(a2,b) if p!=q][:3])
print(f'csv rows {len(data)} cols {len(head)} bom {bom} crlf {crlf} guarded {guard} diff {bad}')
if bad or not bom or not crlf:print('Error: CSV 검사 실패')
