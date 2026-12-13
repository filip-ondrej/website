$ErrorActionPreference = 'Stop'
# Only install the handover rule globally; preserve unrelated global instructions.
$instructionPath = 'C:\Users\ondre\.codex\AGENTS.md'
$sourcePath = Join-Path $PSScriptRoot 'review-global-instructions.md'
$begin = '<!-- BEGIN filipondrej-review-handover -->'
$end = '<!-- END filipondrej-review-handover -->'
$block = $begin + "`n" + [IO.File]::ReadAllText($sourcePath).Trim() + "`n" + $end
$existing = if (Test-Path -LiteralPath $instructionPath) { [IO.File]::ReadAllText($instructionPath) } else { '' }
$pattern = [regex]::Escape($begin) + '.*?' + [regex]::Escape($end)
if ([regex]::IsMatch($existing, $pattern, [Text.RegularExpressions.RegexOptions]::Singleline)) {
    $updated = [regex]::Replace($existing, $pattern, [Text.RegularExpressions.MatchEvaluator]{ param($match) $block }, [Text.RegularExpressions.RegexOptions]::Singleline)
} else {
    $separator = if ($existing.Trim()) { "`n`n" } else { '' }
    $updated = $existing.TrimEnd() + $separator + $block + "`n"
}
New-Item -ItemType Directory -Path (Split-Path -Parent $instructionPath) -Force | Out-Null
[IO.File]::WriteAllText($instructionPath, $updated, [Text.UTF8Encoding]::new($false))
if (-not [IO.File]::ReadAllText($instructionPath).Contains($block)) { throw 'Global handover instruction verification failed.' }
Write-Output "Installed and verified handover pointer: $instructionPath"
