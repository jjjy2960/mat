import sys,openpyxl
wb=openpyxl.load_workbook(sys.argv[1],read_only=True)
out=[]
for ws in wb.worksheets:
    n=0
    for r in ws.iter_rows(values_only=True):
        if any(c not in (None,'') for c in r): n+=1
    out.append(ws.title+'='+str(n))
print('|'.join(out))
