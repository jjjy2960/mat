import os,sys,json,zipfile,re
from openpyxl import load_workbook
D=sys.argv[1];tag=sys.argv[2];FX=os.path.join(os.path.dirname(os.path.abspath(__file__)),'fx138','f','');J=json.load(open(D+tag+'.json',encoding='utf-8'))
def rows(n):
    try: ws=load_workbook(f'{D}{tag}_{n}.xlsx').worksheets[0]
    except Exception as e: return None,None
    return [[c.value for c in r] for r in ws.iter_rows()],ws
bad=0
def ok(n,c,m):
    global bad
    print(('통과 ' if c else 'Error: ')+n+' '+str(m)[:330]); bad+= not c
def last(n):
    a,ws=rows(n); return (a[-3] if a else None),ws,a
def eq(n,exp,he):
    a,ws=rows(n)
    if a is None: return ok(n,False,'엑셀 없음: '+(J.get(n,{}).get('msg','')[:120].replace('\n',' ')))
    r=a[he] if len(a)>he else None
    ok(n,r==exp,f'{r}' if r==exp else f'나옴 {r} / 기대 {exp}')
T='총무 일반'
def go(k,f):
    if k in J:
        try:f()
        except Exception as e: ok(k,False,'예외 '+repr(e))
go('c01',lambda:eq('c01',[7,'총무과',None,T,'2010~2012','30년','메모 / 임시번호 A-0001'],1))
go('c02',lambda:eq('c02',[7,None,None,'총무과',None,'서무',T,None,12,None,'00123','2010~2012','30년'],1))
go('c03',lambda:eq('c03',[7,T,'2010~2012','30년',None,None,'메모 / 임시번호 A-0001'],2))
go('c04',lambda:eq('c04',['01-01',None,12,T,'2010~2012','30년'],2))
for k in('c05','c06','c07'): go(k,lambda k=k:eq(k,[7,T,'2010~2012','30년',None,None,'메모 / 임시번호 A-0001'],1))
B=[7,'총무과',T,'2010~2012','30년','메모 / 임시번호 A-0001']
go('c08',lambda:eq('c08',B,4)); go('c09',lambda:eq('c09',B,5))
go('c10',lambda:eq('c10',[7,T,'2010~2012']+[None]*5+['메모 / 임시번호 A-0001'],2))
def c13():
    a,ws=rows('c13');r=a[1];f=[c.number_format for c in ws[2]]
    ok('c13',r[2:]==[2010,2012,2042] and not any('y' in x for x in f[2:]),f'{r} {f}')
go('c13',c13)
def c14():
    eq('c14',[7,None,'2010~2012','30년',T],1);_,ws=rows('c14');ok('c14 숨김',ws.column_dimensions['B'].hidden,ws.column_dimensions['B'].hidden)
go('c14',c14)
go('c15',lambda:ok('c15',J['c15']['sheet']=='올해양식',J['c15']['sheet']))
go('c16',lambda:eq('c16',B,1))
def c18(k):
    _,ws=rows(k);c=ws['C2'];ok(k,(c.font.color is None or c.font.color.rgb!='FFFFFFFF') and (k!='c18' or(c.font.name=='바탕' and c.alignment.horizontal=='left')),(c.font.color and c.font.color.rgb,c.font.name,c.alignment.horizontal))
go('c18',lambda:c18('c18'));go('c18b',lambda:c18('c18b'))
go('c19',lambda:eq('c19',B[:6]+[rows('c19')[0][1][6] if rows('c19')[0] else 0,None],1))
for k in('c20','c20b'): go(k,lambda k=k:(eq(k,B,1),print('     ',J[k]['ms'],'ms')))
go('c21',lambda:ok('c21',re.fullmatch(r'\(작성기준일: 20\d\d-\d\d-\d\d 현재, 단위: 권\)',str(rows('c21')[0][1][0])),rows('c21')[0][1][0]))
def c22():
    a,ws=rows('c22');m=sorted(map(str,ws.merged_cells.ranges));ok('c22',a[1][1]==T and 'B2:D2' in m and 'G3:H3' in m and not [c for c in J['c22']['cols'] if c.split('|')[2]=='x'],(a[1],m,J['c22']['cols']))
go('c22',c22)
def bords(p):
    z=zipfile.ZipFile(p);s=z.read('xl/styles.xml').decode();sh=z.read('xl/worksheets/sheet1.xml').decode()
    bs=re.findall(r'<border(?:\s[^>]*)?(?:/>|>.*?</border>)',s.split('<borders')[1].split('</borders>')[0],re.S)
    xf=re.findall(r'<xf [^>]*?>',s.split('<cellXfs')[1].split('</cellXfs>')[0]);o={}
    for m in re.finditer(r'<c r="([A-E][12])"([^>]*)>',sh):
        i=re.search(r' s="(\d+)"',m[2]);
        if not i: continue
        b=bs[int(re.search(r'borderId="(\d+)"',xf[int(i[1])])[1])];o[m[1]]=''.join(x[0] for x in('left','right','top','bottom') if re.search('<'+x+r' style="medium"',b))
    return o,re.search(r'<sheetFormatPr[^>]*>',sh)[0],re.findall(r'<col [^>]*>',sh)
def c24():
    a=bords(FX+'c24.xlsx');b=bords(f'{D}{tag}_c24.xlsx');ok('c24 테두리',a[0]==b[0],{k:(a[0].get(k),b[0].get(k)) for k in a[0] if a[0][k]!=b[0].get(k)})
    _,ws=rows('c24');ok('c24 너비',abs((ws.column_dimensions['A'].width if 'A' in ws.column_dimensions else ws.sheet_format.defaultColWidth or 8.43)-15)<.1,(b[1],b[2]))
go('c24',c24)
go('c26',lambda:ok('c26',len(J['c26']['cols'])==160 or '빠' in J['c26']['msg'],(len(J['c26']['cols']),J['c26']['msg'][:100])))
go('g1',lambda:eq('g1',B,2))
go('g2',lambda:ok('g2',[c.split('|')[2] for c in J['g2']['cols']]==['serial','shelf','x','x','org','dept','y1','y2','ret','title','form','note'],[c.split('|')[2] for c in J['g2']['cols']]))
go('g3',lambda:eq('g3',[7,T,'2010~2012','30년','기록관','김','메모 / 임시번호 A-0001'],1))
def c11():
    ok('c11 이름',len(set(J['c11']['inp']))==len(J['c11']['inp'])>0 and '폐기' in str(J['c11']['cols'][6].split('|')[5]),J['c11']['inp'])
    N='메모 / 임시번호 A-0001';eq('c11',[7,T,2010,2012,'30년',N,'폐기일A','폐기인A'],2);eq('c11re',[7,T,2010,2012,'30년',N,None,None,'폐기일A','폐기인A'],2);print('     ',J['c11']['r1']['cols'][6:])
go('c11',c11)
def c12():
    for n,e in(('c12',[8,'인사 기록',2001,'40','기록관',None,'인사과']),('c12same',[8,'인사 기록',2001,'40','기록관',None,'인사과']),('c12ins',[8,None,'인사 기록',2001,'40','기록관',None,'인사과'])):
        eq(n,e,2)
    ok('c12 알림','없' in J['c12']['r2']['msg'].split('이미 있어')[-1],J['c12']['r2']['msg'].split('이미 있어')[-1][:200])
go('c12',c12)
print('틀린 것',bad)
