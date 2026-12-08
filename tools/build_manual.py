"""관리자 매뉴얼 만들기: docs/manual/관리자_매뉴얼.src.html + img/*.jpg -> 관리자_매뉴얼.html (그림 내장)"""
import base64, re, sys, pathlib
D = pathlib.Path(__file__).resolve().parent.parent / 'docs' / 'manual'
s = (D / '관리자_매뉴얼.src.html').read_text(encoding='utf-8')
def sub(m):
    name, cap = m.group(1), m.group(2)
    p = D / 'img' / (name + '.jpg')
    if not p.exists(): sys.exit('그림 없음: ' + name)
    b = base64.b64encode(p.read_bytes()).decode()
    return f'<figure><img src="data:image/jpeg;base64,{b}" alt="{cap}"><figcaption>{cap}</figcaption></figure>'
out, n = re.subn(r'\{\{img:([a-z0-9_]+)\|([^}]*)\}\}', sub, s)
(D / '관리자_매뉴얼.html').write_text(out, encoding='utf-8')
print('그림', n, '개 넣음,', len(out)//1024, 'KB')
