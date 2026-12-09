# the fool: descarga los audios de la última lista exportada desde TikTok
# y los empaqueta en un zip para importarlo en la app del iPhone.
# Funciona con Windows PowerShell 5.1 (viene con Windows 10/11) y PowerShell 7.

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 } catch {}

function Salir($codigo) { Write-Host ''; Read-Host 'Pulsa Enter para cerrar'; exit $codigo }

$descargas = Join-Path $env:USERPROFILE 'Downloads'
$lista = Get-ChildItem -Path $descargas -Filter 'the-fool-lista*.json' -ErrorAction SilentlyContinue |
    Sort-Object LastWriteTime -Descending | Select-Object -First 1
if (-not $lista) {
    Write-Host 'No encuentro ningún archivo the-fool-lista....json en Descargas.' -ForegroundColor Yellow
    Write-Host 'Primero pulsa el marcador "the fool · sincronizar" en tiktok.com.'
    Salir 1
}

$texto = [IO.File]::ReadAllText($lista.FullName, [Text.Encoding]::UTF8)
$items = @($texto | ConvertFrom-Json | ForEach-Object { $_ })
if ($items.Count -eq 0) { Write-Host 'La lista está vacía.'; Salir 1 }

Write-Host ("Lista: {0}  ({1} sonidos)" -f $lista.Name, $items.Count)
Write-Host ''

$sello = Get-Date -Format 'yyyy-MM-dd_HHmm'
$tmp = Join-Path $env:TEMP ("the-fool-" + $sello)
if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force }
New-Item -ItemType Directory -Path $tmp | Out-Null

$ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
$cab = @{ 'Referer' = 'https://www.tiktok.com/' }
$biblio = New-Object System.Collections.ArrayList
$fallos = New-Object System.Collections.ArrayList
$i = 0

foreach ($m in $items) {
    $i++
    Write-Host ("[{0}/{1}] {2}" -f $i, $items.Count, $m.titulo)
    $id = [string]$m.id
    $destino = Join-Path $tmp ($id + '.mp3')
    try {
        $r = Invoke-WebRequest -Uri $m.audio -OutFile $destino -UserAgent $ua -Headers $cab -UseBasicParsing -PassThru -TimeoutSec 60
        $archivo = $id + '.mp3'
        $tipo = [string]($r.Headers['Content-Type'])
        if ($tipo -match 'mp4|m4a|aac') {
            $archivo = $id + '.m4a'
            Move-Item $destino (Join-Path $tmp $archivo) -Force
        }
        $e = [ordered]@{ id = $id; titulo = [string]$m.titulo; autor = [string]$m.autor; duracion = $m.duracion; archivo = $archivo }
        if ($m.portada) {
            try {
                $p = 'portada-' + $id + '.jpg'
                Invoke-WebRequest -Uri $m.portada -OutFile (Join-Path $tmp $p) -UserAgent $ua -UseBasicParsing -TimeoutSec 30 | Out-Null
                $e['portada_archivo'] = $p
            } catch {}
        }
        [void]$biblio.Add([pscustomobject]$e)
    } catch {
        [void]$fallos.Add($m.titulo)
        Write-Host ('   no se pudo descargar: ' + $_.Exception.Message) -ForegroundColor Yellow
        if (Test-Path $destino) { Remove-Item $destino -Force }
    }
    Start-Sleep -Milliseconds 300
}

if ($biblio.Count -eq 0) {
    Write-Host ''
    Write-Host 'No se ha podido descargar ningún audio.' -ForegroundColor Red
    Write-Host 'Si pasó mucho rato desde que pulsaste el botón, los enlaces caducan: vuelve a pulsarlo y elige exportarlos todos otra vez.'
    Remove-Item $tmp -Recurse -Force
    Salir 1
}

$json = ConvertTo-Json -InputObject @($biblio.ToArray()) -Depth 3
[IO.File]::WriteAllText((Join-Path $tmp 'biblioteca.json'), $json, (New-Object Text.UTF8Encoding $false))

$zip = Join-Path $descargas ('the-fool-' + $sello + '.zip')
if (Test-Path $zip) { Remove-Item $zip -Force }
Add-Type -AssemblyName System.IO.Compression.FileSystem
[IO.Compression.ZipFile]::CreateFromDirectory($tmp, $zip)
Remove-Item $tmp -Recurse -Force

Write-Host ''
Write-Host ("Listo: {0} audios en {1}" -f $biblio.Count, $zip) -ForegroundColor Green
if ($fallos.Count -gt 0) { Write-Host ("{0} no se pudieron descargar." -f $fallos.Count) -ForegroundColor Yellow }
Write-Host 'Pásalo al iPhone (iCloud Drive o AirDrop) y en la app: menú > Importar audios.'
Start-Process explorer.exe -ArgumentList ('/select,"' + $zip + '"')
Salir 0
