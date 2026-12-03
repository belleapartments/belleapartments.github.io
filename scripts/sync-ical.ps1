# sync-ical.ps1 - citeste calendarele iCal exportate din Booking si Airbnb si scrie date/disponibilitate.json.
# Pastreaza DOAR intervalele ocupate (fara nume, telefoane sau descrieri ale rezervarilor).
#
# Linkurile vin din variabila de mediu ICAL_URLS (secret GitHub), format JSON:
#   { "central":    ["https://ical.booking.com/...", "https://www.airbnb.com/calendar/ical/....ics?s=..."],
#     "republicii": ["...", "..."],
#     "bratianu":   ["...", "..."] }
# Pentru test local se pot da si cai catre fisiere .ics in loc de URL-uri.
param(
    [string]$IcalJson = $env:ICAL_URLS,
    [string]$Out = (Join-Path $PSScriptRoot '..\date\disponibilitate.json')
)
$ErrorActionPreference = 'Stop'
if (-not $IcalJson) { throw 'Lipseste ICAL_URLS (JSON cu linkurile iCal pe apartament).' }
$surse = $IcalJson | ConvertFrom-Json

# Linkuri individuale (secrete separate, ex. ICAL_REPUBLICII_BOOKING) inlocuiesc linkul de acelasi tip din ICAL_URLS.
# Asa un link nou se lipeste direct in GitHub, fara sa refaci tot JSON-ul.
foreach ($p in @($surse.PSObject.Properties)) {
    foreach ($tip in 'booking', 'airbnb') {
        $nou = [Environment]::GetEnvironmentVariable(('ICAL_' + $p.Name + '_' + $tip).ToUpper())
        if ($nou -and $nou.Trim()) {
            $p.Value = @(@($p.Value) | Where-Object { $_ -notmatch "$tip\.com" }) + $nou.Trim()
        }
    }
}

function Get-IcalText([string]$src) {
    if ($src -notmatch '^https?://') { return [IO.File]::ReadAllText((Resolve-Path $src)) }
    for ($i = 1; $i -le 3; $i++) {
        try {
            $r = Invoke-WebRequest -Uri $src -UseBasicParsing -TimeoutSec 60 -Headers @{ 'User-Agent' = 'Mozilla/5.0 (calendar-sync)' }
            $c = $r.Content
            if ($c -is [byte[]]) { $c = [Text.Encoding]::UTF8.GetString($c) }
            if ($c -notmatch 'BEGIN:VCALENDAR') { throw 'raspunsul nu este un calendar iCal' }
            return $c
        } catch {
            if ($i -eq 3) { throw }
            Start-Sleep -Seconds (5 * $i)
        }
    }
}

# Intoarce lista de [start, end) ca 'yyyy-MM-dd' (end = ziua plecarii)
function Read-Ical([string]$text) {
    $text = $text -replace "`r`n[ `t]", '' -replace "`n[ `t]", ''   # linii continuate (RFC 5545)
    $ev = New-Object System.Collections.ArrayList
    foreach ($blk in [regex]::Matches($text, '(?s)BEGIN:VEVENT(.*?)END:VEVENT')) {
        $b = $blk.Groups[1].Value
        if ($b -match '(?m)^STATUS:CANCELLED') { continue }
        $s = [regex]::Match($b, '(?m)^DTSTART[^:]*:(\d{8})')
        $e = [regex]::Match($b, '(?m)^DTEND[^:]*:(\d{8})')
        if (-not $s.Success) { continue }
        $start = [datetime]::ParseExact($s.Groups[1].Value, 'yyyyMMdd', $null)
        $end = if ($e.Success) { [datetime]::ParseExact($e.Groups[1].Value, 'yyyyMMdd', $null) } else { $start.AddDays(1) }
        if ($end -le $start) { $end = $start.AddDays(1) }
        [void]$ev.Add(@($start, $end))
    }
    return , $ev   # virgula: altfel PowerShell "desface" lista cand are un singur element
}

# Uneste intervalele care se suprapun sau se ating
function Merge-Ranges($ranges) {
    $res = New-Object System.Collections.ArrayList
    if ($ranges.Count -eq 0) { return , $res }
    # sortam indicii dupa data sosirii (pipeline-ul ar "desface" perechile de date)
    $ordine = 0..($ranges.Count - 1) | Sort-Object { $ranges[$_][0] }
    foreach ($i in $ordine) {
        $r = $ranges[$i]
        if ($res.Count -and $r[0] -le $res[$res.Count - 1][1]) {
            if ($r[1] -gt $res[$res.Count - 1][1]) { $res[$res.Count - 1][1] = $r[1] }
        } else { [void]$res.Add(@($r[0], $r[1])) }
    }
    return , $res
}

$azi = (Get-Date).Date
$rezultat = [ordered]@{}
$erori = @()
$vechi = $null
if (Test-Path $Out) { try { $vechi = Get-Content $Out -Raw -Encoding UTF8 | ConvertFrom-Json } catch { } }

foreach ($p in $surse.PSObject.Properties) {
    $id = $p.Name
    $toate = New-Object System.Collections.ArrayList; $esec = $false
    foreach ($src in @($p.Value)) {
        try { foreach ($r in (Read-Ical (Get-IcalText $src))) { [void]$toate.Add($r) } }
        catch { $esec = $true; $erori += "$id : $($_.Exception.Message)" }
    }
    if ($esec -and $vechi -and $vechi.apartamente.$id) {
        # daca o sursa a picat, nu "eliberam" date: pastram intervalele vechi si le adaugam pe cele noi
        foreach ($r in $vechi.apartamente.$id) {
            if ($r -isnot [array] -or $r.Count -ne 2) { continue }
            [void]$toate.Add(@([datetime]::ParseExact($r[0], 'yyyy-MM-dd', $null), [datetime]::ParseExact($r[1], 'yyyy-MM-dd', $null)))
        }
    }
    $viitoare = New-Object System.Collections.ArrayList
    foreach ($r in $toate) { if ($r[1] -gt $azi) { [void]$viitoare.Add($r) } }
    $lista = New-Object System.Collections.ArrayList
    foreach ($r in (Merge-Ranges $viitoare)) { [void]$lista.Add(@($r[0].ToString('yyyy-MM-dd'), $r[1].ToString('yyyy-MM-dd'))) }
    $rezultat[$id] = $lista
}

$obj = [ordered]@{ actualizat = (Get-Date).ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ssZ'); apartamente = $rezultat }
$json = $obj | ConvertTo-Json -Depth 5 -Compress
[IO.File]::WriteAllText([IO.Path]::GetFullPath($Out), $json, (New-Object Text.UTF8Encoding $false))
foreach ($id in $rezultat.Keys) { Write-Host ("{0,-12} {1} intervale ocupate" -f $id, $rezultat[$id].Count) }
if ($erori) { $erori | ForEach-Object { Write-Warning $_ }; if ($erori.Count -ge @($surse.PSObject.Properties).Count) { exit 1 } }
