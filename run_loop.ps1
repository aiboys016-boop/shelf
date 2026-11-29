# Claude Code Autonomous Execution Loop (PowerShell) - ULTRA-FAST 2s ENGINE
param(
    [string]$TaskPrompt = "Read task_plan.md and execute the next pending tasks in src/. Modify the required components, check syntax with npm run build, and mark items complete in task_plan.md. Do not ask questions, take direct action."
)

# Auto-detect project directory if run from user home
if (-not (Test-Path "package.json") -and -not (Test-Path "astro.config.mjs")) {
    if (Test-Path "d:\affi;ate\package.json") {
        Set-Location "d:\affi;ate"
        Write-Host "[INFO] Auto-navigated to project directory: d:\affi;ate" -ForegroundColor Green
    }
}

$host.UI.RawUI.WindowTitle = "Claude Code Autonomous Agent Loop (UniqueDigit)"
Write-Host "====================================================================" -ForegroundColor Cyan
Write-Host "       CLAUDE CODE AUTONOMOUS AGENT LOOP (ULTRA-FAST ~2s ENGINE)" -ForegroundColor Green
Write-Host "====================================================================" -ForegroundColor Cyan
Write-Host "[INFO] Working Directory: $((Get-Location).Path)" -ForegroundColor Yellow
Write-Host "[INFO] Base URL: http://127.0.0.1:20128" -ForegroundColor Yellow
Write-Host "[INFO] Active Model: Claude Sonnet 4.6 (PRO · ~2.5s turn time!)" -ForegroundColor Green
Write-Host "[INFO] Failover Chain: Claude Sonnet 4.6 -> Gemini 3.1 Flash Lite -> Nemotron 30B -> Nemotron 550B" -ForegroundColor Yellow
Write-Host "[INFO] Memory Ingestion: DISABLED (No token waste)" -ForegroundColor Green
Write-Host "[INFO] Auto-Compact Window: 160000 (Thrashing Protected)" -ForegroundColor Yellow
Write-Host "[INFO] Permissions: Bypassed (--dangerously-skip-permissions)" -ForegroundColor Yellow
Write-Host "====================================================================" -ForegroundColor Cyan

$env:ANTHROPIC_BASE_URL = "http://127.0.0.1:20128"
$env:ANTHROPIC_AUTH_TOKEN = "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"
$env:ANTHROPIC_API_KEY = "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"
$env:CLAUDE_CODE_AUTO_COMPACT_WINDOW = "160000"
$env:CLAUDE_CODE_ENABLE_GATEWAY_MODEL_DISCOVERY = "1"
$env:CLAUDE_CODE_DISABLE_AUTO_MEMORY = "1"

$models = @(
    "agy/claude-sonnet-4-6",
    "agy/gemini-3.1-flash-lite",
    "nvidia/nvidia/nemotron-3-nano-omni-30b-a3b-reasoning",
    "nvidia/nvidia/nemotron-3-ultra-550b-a55b"
)

$modelIndex = 0
$iteration = 1
$currentPrompt = $TaskPrompt

while ($true) {
    $activeModel = $models[$modelIndex]
    $env:ANTHROPIC_MODEL = $activeModel
    $timestamp = (Get-Date).ToString("HH:mm:ss")

    Write-Host "`n--------------------------------------------------------------------" -ForegroundColor Gray
    Write-Host "[LOOP] Starting Autonomous Turn #$iteration at $timestamp" -ForegroundColor Cyan
    Write-Host "[MODEL] Active: $activeModel (⚡ Fast 2-3s Mode)" -ForegroundColor Magenta
    Write-Host "[PROMPT] $currentPrompt" -ForegroundColor DarkGray
    Write-Host "--------------------------------------------------------------------" -ForegroundColor Gray

    $exitCode = 0
    try {
        & claude -p "$currentPrompt" --dangerously-skip-permissions
        $exitCode = $LASTEXITCODE
    } catch {
        Write-Host "[WARN] Execution error: $_" -ForegroundColor Red
        $exitCode = 1
    }

    if ($exitCode -ne 0) {
        Write-Host "`n[FAILOVER TRIGGERED] Turn #$iteration exited with code $exitCode." -ForegroundColor Yellow
        Write-Host "[FAILOVER] Model $activeModel hit rate-limit or quota issue. Rotating to next model..." -ForegroundColor Yellow
        $modelIndex = ($modelIndex + 1) % $models.Count
        $newModel = $models[$modelIndex]
        Write-Host "[FAILOVER] Automatically switching to: $newModel" -ForegroundColor Green
        Start-Sleep -Seconds 2
    } else {
        Write-Host "`n[SUCCESS] Turn #$iteration completed successfully with $activeModel." -ForegroundColor Green
        Start-Sleep -Seconds 1
    }

    $iteration++
    if ($iteration -ge 500) {
        Write-Host "[INFO] Reached 500 turns. Resetting iteration counter..." -ForegroundColor Yellow
        $iteration = 1
    }

    $currentPrompt = "Continue directly with the next implementation steps in task_plan.md. Modify code files, verify with npm run build, and keep progressing until fully done."
}
