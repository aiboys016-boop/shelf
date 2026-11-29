@echo off
setlocal enabledelayedexpansion
title Claude Code Autonomous Execution Loop (UniqueDigit)

:: Auto-detect and navigate to project directory if run from home or elsewhere
if not exist "package.json" (
    if exist "d:\affi;ate\package.json" (
        cd /d "d:\affi;ate"
        echo [INFO] Auto-navigated to project directory: d:\affi;ate
    )
)

echo ====================================================================
echo    CLAUDE CODE AUTONOMOUS AGENT LOOP (ULTRA-FAST ~2s ENGINE)
echo ====================================================================
echo [INFO] Working Directory: %CD%
echo [INFO] Base URL: http://127.0.0.1:20128
echo [INFO] Active Model: Claude Sonnet 4.6 (PRO · ~2.5s turn time!)
echo [INFO] Failover: Claude Sonnet 4.6 -> Gemini 3.1 Flash Lite -> Nemotron 30B -> Nemotron 550B
echo [INFO] Memory Ingestion: DISABLED (No token waste)
echo [INFO] Auto-Compact Window: 160000 (Anti-Thrashing Active)
echo [INFO] Permissions: Bypassed (--dangerously-skip-permissions)
echo ====================================================================

set "TASK_PROMPT=%~1"
if "%TASK_PROMPT%"=="" (
    set "TASK_PROMPT=Read task_plan.md and execute the next pending tasks in src/. Modify the required components, check syntax with npm run build, and mark items complete in task_plan.md. Do not ask questions, take direct action."
)

set ANTHROPIC_BASE_URL=http://127.0.0.1:20128
set ANTHROPIC_AUTH_TOKEN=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
set ANTHROPIC_API_KEY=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
set CLAUDE_CODE_AUTO_COMPACT_WINDOW=160000
set CLAUDE_CODE_ENABLE_GATEWAY_MODEL_DISCOVERY=1
set CLAUDE_CODE_DISABLE_AUTO_MEMORY=1

set MODEL_0=agy/claude-sonnet-4-6
set MODEL_1=agy/gemini-3.1-flash-lite
set MODEL_2=nvidia/nvidia/nemotron-3-nano-omni-30b-a3b-reasoning
set MODEL_3=nvidia/nvidia/nemotron-3-ultra-550b-a55b
set MODEL_COUNT=4
set MODEL_IDX=0

set ITER=1

:loop
if !MODEL_IDX! EQU 0 set ANTHROPIC_MODEL=!MODEL_0!
if !MODEL_IDX! EQU 1 set ANTHROPIC_MODEL=!MODEL_1!
if !MODEL_IDX! EQU 2 set ANTHROPIC_MODEL=!MODEL_2!
if !MODEL_IDX! EQU 3 set ANTHROPIC_MODEL=!MODEL_3!

echo.
echo --------------------------------------------------------------------
echo [LOOP] Starting Turn #!ITER! at %TIME%
echo [MODEL] Active: !ANTHROPIC_MODEL! (⚡ Ultra-Fast 2s Mode)
echo --------------------------------------------------------------------

claude -p "%TASK_PROMPT%" --dangerously-skip-permissions

set EXIT_CODE=%ERRORLEVEL%
if !EXIT_CODE! NEQ 0 (
    echo.
    echo [FAILOVER] Turn #!ITER! exited with error code: !EXIT_CODE!
    echo [FAILOVER] Model !ANTHROPIC_MODEL! hit rate-limit or quota. Switching to next model...
    set /a MODEL_IDX=(!MODEL_IDX! + 1) %% !MODEL_COUNT!
    timeout /t 2 /nobreak >nul
) else (
    echo [SUCCESS] Turn #!ITER! completed successfully with !ANTHROPIC_MODEL!.
    timeout /t 1 /nobreak >nul
)

set /a ITER+=1
if !ITER! GEQ 500 (
    echo [INFO] Reached 500 turns. Resetting iteration counter.
    set ITER=1
)

set "TASK_PROMPT=Continue directly with the next implementation steps in task_plan.md. Modify code files, verify with npm run build, and keep progressing until fully done."
goto loop
