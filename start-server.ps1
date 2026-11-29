# 로컬 웹 서버 (인터넷 필요 없음) — 이 폴더를 http://localhost:8030/ 으로 엽니다.
# 3D 모델(GLB)이나 영상을 넣었을 때 브라우저 보안 때문에 필요할 수 있습니다.
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$port = 8030
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")
$listener.Start()
Write-Host "사이트가 열렸습니다: http://localhost:$port/   (이 창을 닫으면 서버가 꺼집니다)"
Start-Process "http://localhost:$port/"
$types = @{ ".html"="text/html; charset=utf-8"; ".css"="text/css"; ".js"="text/javascript"; ".json"="application/json"; ".svg"="image/svg+xml";
  ".png"="image/png"; ".jpg"="image/jpeg"; ".jpeg"="image/jpeg"; ".webp"="image/webp"; ".gif"="image/gif"; ".mp4"="video/mp4"; ".webm"="video/webm";
  ".mp3"="audio/mpeg"; ".glb"="model/gltf-binary"; ".gltf"="model/gltf+json"; ".woff2"="font/woff2"; ".txt"="text/plain; charset=utf-8" }
function Send-Video($request, $response, $file, $buffer) {
  $stream = [System.IO.File]::OpenRead($file)
  try {
    $size = $stream.Length
    [long]$first = 0
    [long]$last = $size - 1
    $response.Headers["Accept-Ranges"] = "bytes"
    $range = $request.Headers["Range"]
    if ($request.HttpMethod -eq "GET" -and !$request.Headers["If-Range"] -and
        $range -match '^bytes=([0-9]*)-([0-9]*)$') {
      $left = $Matches[1]
      $right = $Matches[2]
      if ($left -or $right) {
        # Values larger than Int64 are beyond any supported file length.
        [long]$value = 0
        if ($left) {
          if (![long]::TryParse($left, [ref]$first)) { $first = [long]::MaxValue }
          if ($right -and [long]::TryParse($right, [ref]$value)) {
            $last = [Math]::Min($last, $value)
          }
        } elseif ([long]::TryParse($right, [ref]$value)) {
          $first = $size - [Math]::Min($size, $value)
        }
        if ($first -gt $last) {
          $response.StatusCode = 416
          $response.Headers["Content-Range"] = "bytes */$size"
          $response.ContentLength64 = 0
          return
        }
        $response.StatusCode = 206
        $response.Headers["Content-Range"] = "bytes $first-$last/$size"
      }
    }
    $remaining = $last - $first + 1
    $response.ContentLength64 = $remaining
    if ($request.HttpMethod -eq "HEAD") { return }
    $stream.Position = $first
    while ($remaining -gt 0) {
      $count = [int][Math]::Min([long]$buffer.Length, $remaining)
      $read = $stream.Read($buffer, 0, $count)
      if ($read -eq 0) { throw "Unexpected end of video file" }
      $response.OutputStream.Write($buffer, 0, $read)
      $remaining -= $read
    }
  } finally {
    $stream.Dispose()
  }
}
$videoBuffer = New-Object byte[] 65536
while ($listener.IsListening) {
  $ctx = $listener.GetContext()
  $path = [System.Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath)
  if ($path.EndsWith("/")) { $path += "index.html" }
  $file = Join-Path $root ($path.TrimStart("/").Replace("/", "\"))
  if (Test-Path $file -PathType Leaf) {
    $ext = [System.IO.Path]::GetExtension($file).ToLower()
    $ctx.Response.ContentType = $(if ($types.ContainsKey($ext)) { $types[$ext] } else { "application/octet-stream" })
    if ($ext -in @(".mp4", ".webm")) {
      try {
        Send-Video $ctx.Request $ctx.Response $file $videoBuffer
        $ctx.Response.Close()
      } catch {
        # Seeking can cancel a request while the response is being written.
        $ctx.Response.Abort()
      }
      continue
    }
    $bytes = [System.IO.File]::ReadAllBytes($file)
    $ctx.Response.ContentLength64 = $bytes.Length
    $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
  } else { $ctx.Response.StatusCode = 404 }
  $ctx.Response.Close()
}
