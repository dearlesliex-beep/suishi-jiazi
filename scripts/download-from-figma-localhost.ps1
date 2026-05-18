# 在 Cursor / Figma 打开「设计」且本地 Dev 资源服务未关闭时，
# 将 index 中引用的 hash 资源下载到 assets/<hash>.svg
# 不修改 HTML。用法: .\scripts\download-from-figma-localhost.ps1

$base = "http://127.0.0.1:3845/assets"
$out = Join-Path $PSScriptRoot "..\assets"
$hashes = @(
  "b8f2ee2a0f8cafac93072710f60ffa8b5b3b55b4",
  "366749e165bfcaf79f124ab0b03441c0c3ba7cb9",
  "29d9315fbebf301a9afa9e89a4d4360e3ca3eeca",
  "5929a5b14fc0b1edafa418789da7bb6698cad7be",
  "9415ef526637083f7aca9ce278c26fb96517e9ae",
  "6d480e9ab52efe349f81dec5d0d8ec7258924eb3",
  "37fc1b710bd2d6d1dfc6260270ae83c70c021f87",
  "dcb7fc29d557c9ea7e95a7ba15daff01b68e2e11",
  "af28c509d35b73c8cf7cf4be61147a41759c170c",
  "2927d64fd0385f5ee00c03ad9f6802160be37c56",
  "82cc950b07a57d8b2d3cfcd2b64372b091442010",
  "563a1eb4d865f672dccc43845b525a532aab5be5",
  "05fe26493f8ba0a4ae091c6ee6307f433dd5e25f",
  "b3c56a48a33191b46ad9d7c1ec4c268cf2c4dd88",
  "fe60d10318982aecb4cfafd2cf70a7bad9761418",
  "aceaf7f46ee417a017b98f049cf4e79e8277e776",
  "c0e0498202caf8047fded2be8866b7dd7138a4d6",
  "1f4a7d6392c7b8582ae7b93a6890a004819cb321",
  "9fffa5a3cf6ce7f945edbcf15a44915a228c16c6",
  "0f842ff187c270b63dc0c964240e7342aef8f443",
  "db3969269a072ca2320d151b757f6cd0bae43168",
  "b2c75bf0fee20b67e9debb45665c09a88497b437",
  "b98dfab331abce65c4a60b1f8efd31057a85ffb1",
  "10089fdb60b79b536801fc2238c241008beaf77d",
  "a6f54963455cd6a5d327d0f619f70c31660cdbdc",
  "e47f26ec1b030e6f092f02f1d7252fd624ff3729"
)

$ok = 0
foreach ($h in $hashes) {
  $url = "$base/$h.svg"
  $dest = Join-Path $out "$h.svg"
  try {
    curl.exe -fsS "$url" -o "$dest" 2>$null
    if ((Test-Path $dest) -and (Get-Item $dest).Length -gt 20) { $ok++ }
    else { if (Test-Path $dest) { Remove-Item $dest -Force } }
  } catch {}
}
Write-Host "Downloaded $ok / $($hashes.Count) (needs Figma local preview on port 3845)"
