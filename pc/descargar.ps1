# the fool: descarga los audios de la última lista exportada desde TikTok
# y los empaqueta en un zip para importarlo en la app del iPhone.
# Funciona con Windows PowerShell 5.1 (viene con Windows 10/11) y PowerShell 7.
#
# Uso:  descargar.ps1               -> todos los sonidos de la lista
#       descargar.ps1 -Limite 200   -> solo los 200 primeros
#
# Si lo cancelas, lo ya descargado se queda en Descargas\the-fool-en-curso
# y la siguiente vez no se vuelve a descargar.

param([int]$Limite = 0)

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
$total = $items.Count
if ($Limite -gt 0 -and $Limite -lt $items.Count) { $items = @($items | Select-Object -First $Limite) }

Write-Host ("Lista: {0}  ({1} sonidos, se procesan {2})" -f $lista.Name, $total, $items.Count)
Write-Host ''

# Carpeta de trabajo que sobrevive a una cancelación
$trabajo = Join-Path $descargas 'the-fool-en-curso'
if (-not (Test-Path $trabajo)) { New-Item -ItemType Directory -Path $trabajo | Out-Null }

# Recupera lo descargado por versiones anteriores que se cancelaron (carpetas en TEMP)
$viejas = @(Get-ChildItem -Path $env:TEMP -Directory -Filter 'the-fool-*' -ErrorAction SilentlyContinue)
$recuperados = 0
foreach ($v in $viejas) {
    foreach ($f in @(Get-ChildItem -Path $v.FullName -File -ErrorAction SilentlyContinue)) {
        $dest = Join-Path $trabajo $f.Name
        if ($f.Length -gt 0 -and -not (Test-Path $dest)) { Move-Item $f.FullName $dest; $recuperados++ }
    }
    Remove-Item $v.FullName -Recurse -Force -ErrorAction SilentlyContinue
}
if ($recuperados -gt 0) { Write-Host ("Recuperados {0} archivos de una descarga cancelada." -f $recuperados) -ForegroundColor Cyan; Write-Host '' }

$ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
$cab = @{ 'Referer' = 'https://www.tiktok.com/' }
$biblio = New-Object System.Collections.ArrayList
$fallos = 0
$caducados = 0
$i = 0

foreach ($m in $items) {
    $i++
    $id = [string]$m.id
    $mp3 = Join-Path $trabajo ($id + '.mp3')
    $m4a = Join-Path $trabajo ($id + '.m4a')
    $archivo = $null
    if ((Test-Path $mp3) -and (Get-Item $mp3).Length -gt 0) { $archivo = $id + '.mp3' }
    elseif ((Test-Path $m4a) -and (Get-Item $m4a).Length -gt 0) { $archivo = $id + '.m4a' }

    if ($archivo) {
        Write-Host ("[{0}/{1}] ya estaba: {2}" -f $i, $items.Count, $m.titulo) -ForegroundColor DarkGray
    } else {
        Write-Host ("[{0}/{1}] {2}" -f $i, $items.Count, $m.titulo)
        $parcial = Join-Path $trabajo ($id + '.parcial')
        try {
            $r = Invoke-WebRequest -Uri $m.audio -OutFile $parcial -UserAgent $ua -Headers $cab -UseBasicParsing -PassThru -TimeoutSec 60
            $archivo = $id + '.mp3'
            if ([string]($r.Headers['Content-Type']) -match 'mp4|m4a|aac') { $archivo = $id + '.m4a' }
            Move-Item $parcial (Join-Path $trabajo $archivo) -Force
        } catch {
            $fallos++
            $msg = $_.Exception.Message
            if ($msg -match '403|410|expired|Forbidden') { $caducados++ }
            Write-Host ('   no se pudo descargar: ' + $msg) -ForegroundColor Yellow
            if (Test-Path $parcial) { Remove-Item $parcial -Force }
            Start-Sleep -Milliseconds 300
            continue
        }
        Start-Sleep -Milliseconds 300
    }

    $e = [ordered]@{ id = $id; titulo = [string]$m.titulo; autor = [string]$m.autor; duracion = $m.duracion; archivo = $archivo }
    $p = 'portada-' + $id + '.jpg'
    $pRuta = Join-Path $trabajo $p
    if (-not (Test-Path $pRuta) -and $m.portada) {
        try { Invoke-WebRequest -Uri $m.portada -OutFile $pRuta -UserAgent $ua -UseBasicParsing -TimeoutSec 30 | Out-Null } catch {}
    }
    if (Test-Path $pRuta) { $e['portada_archivo'] = $p }
    [void]$biblio.Add([pscustomobject]$e)
}

if ($biblio.Count -eq 0) {
    Write-Host ''
    Write-Host 'No se ha podido descargar ningún audio.' -ForegroundColor Red
    Write-Host 'Los enlaces caducan: vuelve a pulsar el botón en TikTok, acepta "exportarlos todos otra vez" y ejecuta esto enseguida.'
    Salir 1
}

# Zip solo con lo de esta lista
$sello = Get-Date -Format 'yyyy-MM-dd_HHmm'
$empaquetar = Join-Path $env:TEMP ('thefool-zip-' + $sello)
if (Test-Path $empaquetar) { Remove-Item $empaquetar -Recurse -Force }
New-Item -ItemType Directory -Path $empaquetar | Out-Null
foreach ($e in $biblio) {
    Copy-Item (Join-Path $trabajo $e.archivo) $empaquetar
    if ($e.portada_archivo) { Copy-Item (Join-Path $trabajo $e.portada_archivo) $empaquetar }
}
$json = ConvertTo-Json -InputObject @($biblio.ToArray()) -Depth 3
[IO.File]::WriteAllText((Join-Path $empaquetar 'biblioteca.json'), $json, (New-Object Text.UTF8Encoding $false))

$zip = Join-Path $descargas ('the-fool-' + $sello + '.zip')
if (Test-Path $zip) { Remove-Item $zip -Force }
Add-Type -AssemblyName System.IO.Compression.FileSystem
[IO.Compression.ZipFile]::CreateFromDirectory($empaquetar, $zip)
Remove-Item $empaquetar -Recurse -Force

Write-Host ''
Write-Host ("Listo: {0} audios en {1}" -f $biblio.Count, $zip) -ForegroundColor Green
if ($fallos -gt 0) {
    Write-Host ("{0} no se pudieron descargar." -f $fallos) -ForegroundColor Yellow
    if ($caducados -gt 0) { Write-Host 'Parecen enlaces caducados: vuelve a pulsar el botón en TikTok (acepta exportarlos todos otra vez) y ejecuta esto; lo ya descargado no se repite.' }
}
Write-Host 'Pásalo al iPhone (iCloud Drive o AirDrop) y en la app: menú > Importar audios.'
Write-Host ('Los audios descargados se guardan también en ' + $trabajo + ' (puedes borrar esa carpeta cuando quieras).')
Start-Process explorer.exe -ArgumentList ('/select,"' + $zip + '"')
Salir 0
