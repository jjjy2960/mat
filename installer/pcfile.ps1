# 고른 HTML이 '서가 목록 작성' PC 파일(허가가 들어 있음)인지 봅니다.
# 끝 코드: 0 = PC 파일 ($o 파일에 UTF-16으로 '자리|이름|끝나는 날')
#          3 = 허가가 없는 원본, 4 = 이 프로그램이 아님, 5 = 읽지 못함
param([string]$p, [string]$o)
try { $t = [IO.File]::ReadAllText($p, [Text.Encoding]::UTF8) } catch { exit 5 }
if (-not $t.Contains('<title>서가 목록 작성 (PC') -or -not $t.Contains('const LIC_EMBED=')) { exit 4 }
$m = [regex]::Match($t, "const LIC_EMBED='(SLRLIC2\.[A-Za-z0-9_\-]+\.[A-Za-z0-9_\-]+)'")
if (-not $m.Success) {
  if ($t -match "const LIC_EMBED='';") { exit 3 }
  exit 4
}
try {
  $b = $m.Groups[1].Value.Split('.')[1].Replace('-', '+').Replace('_', '/')
  while ($b.Length % 4) { $b += '=' }
  $j = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($b)) | ConvertFrom-Json
  $end = [DateTimeOffset]::FromUnixTimeMilliseconds([int64]$j.exp).LocalDateTime.ToString('yyyy-MM-dd')
  [IO.File]::WriteAllText($o, ("{0}|{1}|{2}" -f $j.code, $j.who, $end), [Text.Encoding]::Unicode)
} catch { }
exit 0
