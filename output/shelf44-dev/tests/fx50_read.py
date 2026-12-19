# v50 시험: 엑셀의 시트 이름과 한 시트(없으면 첫 시트)의 칸 글자를 JSON으로
import openpyxl,json,sys
wb=openpyxl.load_workbook(sys.argv[1]);name=sys.argv[2] if len(sys.argv)>2 else ''
ws=wb[name] if name in wb.sheetnames else (None if name else wb.worksheets[0])
rows=[[str(c) for c in r if c is not None] for r in ws.iter_rows(values_only=True)] if ws is not None else []
print(json.dumps({'n':wb.sheetnames,'r':rows},ensure_ascii=False))
