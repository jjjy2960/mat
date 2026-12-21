import re,sys,collections
s=open(sys.argv[1],encoding='utf-8').read()
css=''.join(re.findall(r'<style[^>]*>(.*?)</style>',s,re.S))
# 인라인 style="" 도
inl=' '.join(re.findall(r'style="([^"]*)"',s))
js=''.join(re.findall(r'<script[^>]*>(.*?)</script>',s,re.S))
jsst=' '.join(re.findall(r"style(?:\.cssText)?=['`\"]([^'`\"]{3,300})",js))
allc=css+' '+inl+' '+jsst
def cnt(pat,txt,norm=lambda x:x.lower()):
    c=collections.Counter(norm(m) for m in re.findall(pat,txt)); return c
hexc=cnt(r'#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b',allc)
rgba=cnt(r'rgba?\([^)]*\)',allc,lambda x:re.sub(r'\s','',x))
fs=cnt(r'font-size:\s*([0-9.]+(?:px|rem|em))',allc)
fw=cnt(r'font-weight:\s*([0-9]+|bold|normal)',allc)
rad=cnt(r'border-radius:\s*([^;}!]+)',allc,lambda x:x.strip())
sh=cnt(r'box-shadow:\s*([^;}!]+)',allc,lambda x:x.strip())
bw=cnt(r'border(?:-(?:top|bottom|left|right))?:\s*([0-9.]+px)',allc)
dur=cnt(r'(?:transition|animation)[^;}]*?([0-9.]+m?s)\b',allc)
mh=cnt(r'min-height:\s*([0-9]+px)',allc)
print('CSS 글자수',len(css),'!important',css.count('!important'),'규칙수',css.count('{'))
print('style 블록 수',len(re.findall(r'<style',s)))
print('var(--) 사용',len(re.findall(r'var\(--',allc)),'정의된 --변수',len(set(re.findall(r'(--[\w-]+)\s*:',css))))
for name,c in [('색 hex',hexc),('rgba',rgba),('글자 크기',fs),('굵기',fw),('둥글기',rad),('그림자',sh),('테두리 두께',bw),('움직임 시간',dur),('최소 높이',mh)]:
    print(f'\n## {name}: 서로 다른 값 {len(c)}개, 사용 {sum(c.values())}번')
    print(', '.join(f'{k}×{v}' for k,v in c.most_common(18)))
