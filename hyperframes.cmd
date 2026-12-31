@echo off
rem HyperFrames CLI launcher (workdir E:\wyn)
rem Prepend bundled Node 22.24 and FFmpeg dirs to PATH, then forward to .bin CLI.
rem Usage: .\hyperframes.cmd <command> [args]
set "NODE_DIR=%~dp0hyperframes\tools\node-v22.24.0-win-x64"
set "FFMPEG_DIR=%~dp0hyperframes\tools\ffmpeg\bin"
set "PATH=%NODE_DIR%;%FFMPEG_DIR%;%PATH%"
"%~dp0hyperframes\node_modules\.bin\hyperframes.cmd" %*
