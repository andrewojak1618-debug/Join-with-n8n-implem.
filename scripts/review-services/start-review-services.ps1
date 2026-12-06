$ErrorActionPreference = 'Stop'
$logPath = Join-Path $PSScriptRoot 'startup.log'
$dockerPath = "$env:LOCALAPPDATA\Programs\DockerDesktop\resources\bin\docker.exe"
$ollamaPath = "$env:LOCALAPPDATA\Programs\OllamaArm64\ollama.exe"

function Write-Status([string]$message) {
  Add-Content -LiteralPath $logPath -Value "$(Get-Date -Format o) $message"
}

function Test-Ollama {
  try {
    $null = Invoke-RestMethod 'http://localhost:11434/api/tags' -TimeoutSec 5
    return $true
  } catch { return $false }
}

function Start-Ollama {
  if (Test-Ollama) { return }
  $env:OLLAMA_MODELS = [Environment]::GetEnvironmentVariable('OLLAMA_MODELS', 'User')
  if (!(Test-Path -LiteralPath $env:OLLAMA_MODELS)) { throw 'Model directory unavailable.' }
  Start-Process -FilePath $ollamaPath -ArgumentList 'serve' -WindowStyle Hidden
  Write-Status 'Started Ollama.'
}

function Start-Docker {
  if (!(Get-Process -Name 'Docker Desktop' -ErrorAction SilentlyContinue)) {
    Start-Process -FilePath "$env:LOCALAPPDATA\Programs\DockerDesktop\Docker Desktop.exe" -WindowStyle Hidden
  }
  for ($attempt = 0; $attempt -lt 60; $attempt++) {
    $ErrorActionPreference = 'Continue'
    & $dockerPath info --format '{{.ServerVersion}}' *> $null
    $ErrorActionPreference = 'Stop'
    if ($LASTEXITCODE -eq 0) { return }
    Start-Sleep -Seconds 5
  }
  throw 'Docker did not become ready within five minutes.'
}

function Start-N8n {
  $state = & $dockerPath inspect n8n --format '{{.State.Running}}'
  if ($LASTEXITCODE -ne 0) { throw 'Regular n8n container missing.' }
  if ($state -ne 'true') {
    & $dockerPath start n8n *> $null
    if ($LASTEXITCODE -ne 0) { throw 'Could not start n8n.' }
  }
}

function Test-Services {
  $null = Invoke-WebRequest 'http://localhost:5678/healthz' -UseBasicParsing -TimeoutSec 15
  $models = Invoke-RestMethod 'http://localhost:11434/api/tags' -TimeoutSec 15
  if ('qwen3:4b-instruct' -notin $models.models.name) { throw 'Required model missing.' }
  $preflightPath = Join-Path $PSScriptRoot 'ollama-model-preflight.cjs'
  $preflightResult = Get-Content -LiteralPath $preflightPath -Raw | & $dockerPath exec -i n8n node -
  if ($LASTEXITCODE -ne 0) { throw 'Ollama model generation preflight failed; do not send the test mail.' }
  Write-Status ($preflightResult -join ' ')
  Write-Status 'Ready: n8n health endpoint and actual model generation from the n8n container passed.'
}

try {
  Write-Status 'Starting service check after sign-in.'
  Start-Ollama
  Start-Docker
  Start-N8n
  Start-Sleep -Seconds 15
  Test-Services
  exit 0
} catch {
  Write-Status "FAILED: $($_.Exception.Message)"
  exit 1
}
