# Installs the cheat menu from the latest release into a game folder (default: the current one).
#   irm https://raw.githubusercontent.com/Gren-95/rpgm_cheat_menu_ng/main/install.ps1 | iex
# To remove it, or to name the folder:
#   & ([scriptblock]::Create((irm <the same address>))) uninstall "C:\path\to\game"

# a script block keeps variables out of the shell it is piped into; no `exit`, which would close it
& {
    param($Command = 'install', $GameDir = (Get-Location).ProviderPath)
    $ErrorActionPreference = 'Stop'
    $ProgressPreference = 'SilentlyContinue'

    $exe = Join-Path ([IO.Path]::GetTempPath()) "rpgm-cheat-menu-ng-$([guid]::NewGuid()).exe"
    try {
        Write-Host 'Downloading the installer...'
        Invoke-WebRequest -UseBasicParsing 'https://github.com/Gren-95/rpgm_cheat_menu_ng/releases/latest/download/rpgm-cheat-menu-ng.exe' -OutFile $exe
        & $exe $Command $GameDir
        if ($LASTEXITCODE -ne 0) { Write-Error "The installer failed (exit code $LASTEXITCODE)." }
    }
    finally {
        Remove-Item $exe -Force -ErrorAction SilentlyContinue
    }
} @args
