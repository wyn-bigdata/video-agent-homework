# 本机 HyperFrames 使用规则

本项目（`hyperframes-demo`）使用本机已安装的 HyperFrames，不是 Trae 内置工具，也不要用 `npx`。

- 所有 HyperFrames 命令使用 `..\hyperframes.cmd`，不要使用 `npx hyperframes`。
- 绝对路径备用：`F:\FDE前言\deepseek_项目开发\default-workspace\hyperframes.cmd`。
- 启动器会自动使用本地 Node 22.24、FFmpeg 和 Chrome；系统 Node 22.17 太旧。
- 常见命令：
  - `..\hyperframes.cmd check`
  - `..\hyperframes.cmd render --output renders\demo.mp4`
  - `..\hyperframes.cmd preview --background`
- 输出参数是 `--output`（简写 `-o`），不是 `--out`。
- `/hyperframes`、`/hyperframes-cli`、`/media-use` 已安装到 Trae 全局技能目录
  `%USERPROFILE%\.trae-cn\skills`；新开一个 Trae 对话后生效。若技能仍不可用，直接阅读
  `..\hyperframes\node_modules\hyperframes\dist\skills\hyperframes\SKILL.md` 及同目录的 `references\`。
- 如果 Chrome 以退出码 `0x80000003` 退出，先在终端执行：
  `$env:HYPERFRAMES_CHROME_SANDBOX='0'`
- 完整安装与使用说明见 `..\HYPERFRAMES.md`。
