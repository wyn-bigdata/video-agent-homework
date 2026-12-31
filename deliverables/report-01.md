# 《为什么咖啡喝完会睡不着？》成片验证报告（01-coffee-sleep）

- 日期：2026-12-31
- 项目目录：`e:\wyn\video-projects\01-coffee-sleep\`
- 成片：`e:\wyn\deliverables\01-coffee-sleep.mp4`
- 抽帧证据目录：`e:\wyn\deliverables\frames-01\`（5 张关键帧 + 12 张转场/入口帧）
- 画幅：16:9，1920×1080，30 fps，H.264 / yuv420p + AAC 48 kHz 立体声
- 片长：90.000 s（2700 帧），12 个镜头，逐镜配音

## 0. 结论摘要

| 项目 | 结果 |
|---|---|
| check（最终） | **exit 0，Check passed，0 error**（12 条 `font_face_local_only` warning，见 §4） |
| render（最终） | **CLI exit 0（`RENDER_EXIT=0`），100% Render complete**，无 blank-frame 警告 |
| ffprobe | 90.000 s / 1920×1080 / 30 fps / 2700 帧 / h264 + aac 48 kHz stereo |
| blackdetect | 0 处黑帧 |
| 抽帧（0/25/50/75/100%） | 无黑帧、无缺字（豆腐块）、无裁切溢出，字幕完整可读 |
| 音画同步 | 12 段配音均在本镜开始后 0.08–0.10 s 起声、镜尾前 ≥0.86 s 收声；镜头间静音段与切镜一一对应 |
| SHA-256 | `EE2C7CE4912FB47F9A1878E3FA0FA5754F8040E60ABF47CA1331F03EB3EF94EF`（s07 指针修复重渲染版，见 §11） |

---

## 1. 逐镜 TTS 配音（12 段）

音色 `longanlingxin_v3.1`，speed 0.95。每镜一条命令，产物写入 `video-projects/01-coffee-sleep/assets/audio/sNN.wav`（路径相对 `e:\wyn`）。命令模板（以 s01 为例）：

```powershell
cd e:\wyn
node qwen-tts.mjs "很多同学早上爱来一杯咖啡提神，喝完脑子清醒、听课有精神。" --out "video-projects/01-coffee-sleep/assets/audio/s01.wav" --voice longanlingxin_v3.1 --speed 0.95
# exit code: 0
```

12 段全部 exit 0，产物：`assets/audio/s01.wav` … `s12.wav`（pcm_s16le / 24000 Hz / mono，后由 HyperFrames 统一转 AAC 48 kHz stereo 混入成片）。

真实时长用本地 ffprobe 逐段读取：

```powershell
& 'e:\wyn\hyperframes\tools\ffmpeg\bin\ffprobe.exe' -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 video-projects\01-coffee-sleep\assets\audio\s01.wav
# exit code: 0（12 段同法）
```

| 镜头 | 字幕/配音文本（取自分镜 spoken） | 文件 | ffprobe 时长 (s) |
|---|---|---|---|
| s01 | 很多同学早上爱来一杯咖啡提神，喝完脑子清醒、听课有精神。 | assets/audio/s01.wav | 5.305 |
| s02 | 可晚上躺上床，脑子还很清醒，翻来覆去睡不着，这是为什么？ | assets/audio/s02.wav | 5.979 |
| s03 | 大脑里有一种叫腺苷的物质，可以理解成身体自己产生的困意信号。 | assets/audio/s03.wav | 5.979 |
| s04 | 人醒着时腺苷越积越多，达到一定量就和大脑接收器结合，发出“该睡觉了”的信号，人就犯困。 | assets/audio/s04.wav | 6.316 |
| s05 | 咖啡里的咖啡因，分子结构和腺苷相似，能抢占腺苷的受体位置。 | assets/audio/s05.wav | 6.316 |
| s06 | 它抢先占住腺苷本该结合的接收器，腺苷接不上，困意信号发不出去，大脑收不到通知，人就觉得精神、不犯困。 | assets/audio/s06.wav | 10.695 |
| s07 | 咖啡因进入身体后要慢慢代谢，通常 3 到 5 小时，快慢因人而异。 | assets/audio/s07.wav | 6.653 |
| s08 | 所以上午喝的咖啡，傍晚可能还有残留，晚上困意被挡住，就容易失眠。 | assets/audio/s08.wav | 6.821 |
| s09 | 想提神又不影响睡眠，记住三点：咖啡尽量安排在上午；下午晚些时候少碰；敏感人群提前喝、控制量。 | assets/audio/s09.wav | 9.937 |
| s10 | 看懂原理，咖啡才能真正帮到我们。 | assets/audio/s10.wav | 3.537 |
| s11 | 总结：腺苷致困、咖啡因挡困、代谢需时间、按需饮用。 | assets/audio/s11.wav | 6.989 |
| s12 | 关于咖啡和睡眠的小知识，就到这里。 | assets/audio/s12.wav | 3.368 |

配音合计 77.895 s。

## 2. 按真实时长重排时间轴（总长 90.0 s）

规则：每镜时长 = 该镜配音时长 + ≈1 s 留白；根 `data-duration="90"`，12 个 scene host 用 `data-start` / `data-duration` 串接，12 条 `<audio class="clip" data-track-index="2" data-volume="1">` 以真实 wav 时长挂载（`index.html`）。

| 镜头 | start (s) | duration (s) | 区间 (s) | audio data-start | audio data-duration |
|---|---|---|---|---|---|
| s01 | 0.0 | 6.3 | 0.0–6.3 | 0 | 5.305 |
| s02 | 6.3 | 6.9 | 6.3–13.2 | 6.3 | 5.979 |
| s03 | 13.2 | 6.9 | 13.2–20.1 | 13.2 | 5.979 |
| s04 | 20.1 | 7.3 | 20.1–27.4 | 20.1 | 6.316 |
| s05 | 27.4 | 7.3 | 27.4–34.7 | 27.4 | 6.316 |
| s06 | 34.7 | 11.7 | 34.7–46.4 | 34.7 | 10.695 |
| s07 | 46.4 | 7.7 | 46.4–54.1 | 46.4 | 6.653 |
| s08 | 54.1 | 7.8 | 54.1–61.9 | 54.1 | 6.821 |
| s09 | 61.9 | 11.0 | 61.9–72.9 | 61.9 | 9.937 |
| s10 | 72.9 | 4.5 | 72.9–77.4 | 72.9 | 3.537 |
| s11 | 77.4 | 8.0 | 77.4–85.4 | 77.4 | 6.989 |
| s12 | 85.4 | 4.6 | 85.4–90.0 | 85.4 | 3.368 |

字幕与配音对齐：每个镜头的字幕胶囊（`.sNN-sub`）在镜内 0.2–0.35 s 淡入并保持到镜尾，完整覆盖该镜整段语音（实测人声起止见 §7）。镜头文案与上表配音文本逐字一致。

## 3. 本阶段补充/修改的镜头

- 新补完 8 个镜头：`compositions/s02-night.html`、`s03-adenosine.html`、`s05-caffeine.html`、`s07-metabolism.html`、`s08-timeline.html`、`s10-desk-calm.html`、`s11-summary.html`、`s12-end.html`，沿用既有配色（暖场景 `#F8EAD0` 系、原理场景 `#EEF4FB/#F2F7FC/#F3F7FC`、夜景 `#1E2A44`）、字体（Microsoft YaHei）、标题/字幕胶囊/卡片样式。
- 睡眠图标统一到蓝/灰体系：橙色月亮/Zzz 改为 `#3F7FD6` 月牙 + `#2F5F9E`/`#5F7086` Zzz（s03、s04、s06、s08、s11、s12 全部统一）。
- s06 受阻标记：棕色咖啡因圆点占据受体、被挡的腺苷以红色 ×（`.s06-x`）与斜杠（`#s06-slash`）标记，Zzz 移入手机框内且不再被描边穿过。
- 修复项（由 check 驱动）：
  - 12 条 `audio_source_unreadable`（ffprobe not found）→ 通过 `HYPERFRAMES_FFMPEG_PATH` / `HYPERFRAMES_FFPROBE_PATH` 指向自带 FFmpeg 解决；
  - `text_over_line`（s06 Zzz 与灯框描边相交）、`contrast_aa_failure`（s06 Zzz、s11 箭头 → 改 `#6E86A3`）、`text_below_floor`（s11 "Zz" 26→34 px）、`dead_stretch` 3 处（s05/s08/s11 末尾补轻微 pulse）、`first_frame_empty`（首帧不再空）；
  - 场景入口空帧：所有镜头首帧由"纯背景"改为"标题/插画已可见 + 轻微位移入场"，消除了转场瞬间 1 帧纯底色（renderer 的 `blank-frame suspect` 警告从 14 条降为 0）；
  - `gsap_repeated_fromto_without_baseline`（s06 `.s06-x`、s09 `.s09-row` 第二次补间改 `tl.to`）；`container_overflow`/`content_overlap` info（s01/s06/s09/s10 的 SVG 根加 `data-layout-allow-overflow`；s08 副标题改为静止入画，避免入场瞬间与"咖啡因残留"标注重叠）。

## 4. check（最终，0 error）

环境变量（CLI 会拒绝项目内 PATH 的 ffmpeg/ffprobe，需显式指定绝对路径）：

```powershell
cd e:\wyn
$env:HYPERFRAMES_CHROME_SANDBOX='0'
$env:HYPERFRAMES_FFMPEG_PATH='e:\wyn\hyperframes\tools\ffmpeg\bin\ffmpeg.exe'
$env:HYPERFRAMES_FFPROBE_PATH='e:\wyn\hyperframes\tools\ffmpeg\bin\ffprobe.exe'
.\hyperframes.cmd check video-projects\01-coffee-sleep --no-cache
# exit code: 0
```

- 完整报告：`e:\wyn\video-projects\01-coffee-sleep\.hyperframes\artifacts\checks\66f1ac2d-5797-4425-939a-315fcb21def9.json`
- 控制台记录：`e:\wyn\out\check-coffee-sleep-final.txt`
- 结论：`◇ Check passed`

| 分区 | 结果 |
|---|---|
| lint | 0 error，12 warning（全部为 `font_face_local_only`：本机 Microsoft YaHei `src: local()`；随后 `gsap_repeated_fromto_without_baseline` 已清零） |
| runtime | 0 errors，0 warnings |
| layout | 0 issues across 10 samples（采样含 s06/s08 曾报的 overflow/overlap info，已清零） |
| motion | 0 errors，0 warnings |
| contrast | 31/31 text checks pass WCAG AA |
| craft | 0 errors，0 warnings（`first_frame_empty`、`dead_stretch`×3、`text_below_floor` 全部清零） |
| audio | 0 errors，0 warnings（12 条音频流均可读） |

> 关于 `font_face_local_only`：`@font-face` 使用本机字体（`local("Microsoft YaHei")`），本机渲染与成片均正常显示；仅提示换机/云端渲染可能回退字体。属于既定可接受 warning。

## 5. render（最终）

```powershell
cd e:\wyn
$env:HYPERFRAMES_CHROME_SANDBOX='0'
$env:HYPERFRAMES_FFMPEG_PATH='e:\wyn\hyperframes\tools\ffmpeg\bin\ffmpeg.exe'
$env:HYPERFRAMES_FFPROBE_PATH='e:\wyn\hyperframes\tools\ffmpeg\bin\ffprobe.exe'
.\hyperframes.cmd render video-projects\01-coffee-sleep -o deliverables\01-coffee-sleep.mp4
```

- CLI 结果：`100% Render complete`，`RENDER_EXIT=0`（同一次调用内 `$LASTEXITCODE` 记录于日志末尾）；`6.7 MB · 1m 30.0s video · rendered in 1m 20.3s`；`blank-frame suspect` 警告 0 条。
- 完整日志：`e:\wyn\out\render-coffee-05.log`
- 说明：终端工具把本次调用标记为 exit 1，原因是渲染完成后 CLI 清理进程尝试写项目外路径（`~/.hyperframes`、Intel ShaderCache 等）被沙箱拦截并打印提示，不影响渲染结果；CLI 自身退出码为 0，日志末尾 `RENDER_EXIT=0`，成片经 ffprobe 与抽帧完整校验。此前几轮 render（`out\render-coffee-01..04.log`）分别用于发现并修复：缓存目录残留 `.chrome.install.lock` 导致等待浏览器安装（已清理，非项目问题）、s09 首帧空白、s08 入场瞬间文字重叠。
- 成片：`e:\wyn\deliverables\01-coffee-sleep.mp4`，7,035,230 字节（§11 指针修复重渲染版）。
- 终帧复核（§10）：`out\check-coffee-sleep-06.txt`（exit 0，0 error，报告 `62aaebcb-efe4-4ee6-a463-79078c22ceab.json`）、`out\render-coffee-06.log`（`RENDER_EXIT=0`，100% Render complete，0 条 blank-frame 警告）。

## 6. ffprobe 验证（成片）

```powershell
& 'e:\wyn\hyperframes\tools\ffmpeg\bin\ffprobe.exe' -v error -show_entries format=duration,size,bit_rate -of default=noprint_wrappers=1 deliverables\01-coffee-sleep.mp4
& 'e:\wyn\hyperframes\tools\ffmpeg\bin\ffprobe.exe' -v error -select_streams v:0 -show_entries stream=codec_name,width,height,r_frame_rate,avg_frame_rate,nb_frames,pix_fmt,duration -of default=noprint_wrappers=1 deliverables\01-coffee-sleep.mp4
& 'e:\wyn\hyperframes\tools\ffmpeg\bin\ffprobe.exe' -v error -select_streams a:0 -show_entries stream=codec_name,sample_rate,channels,channel_layout,duration,bit_rate -of default=noprint_wrappers=1 deliverables\01-coffee-sleep.mp4
# exit code: 0
```

```text
== FORMAT ==
duration=90.000000
size=6987094
bit_rate=621075
== VIDEO ==
codec_name=h264
width=1920
height=1080
pix_fmt=yuv420p
r_frame_rate=30/1
avg_frame_rate=30/1
duration=90.000000
nb_frames=2700
== AUDIO ==
codec_name=aac
sample_rate=48000
channels=2
channel_layout=stereo
duration=90.000000
bit_rate=167004
```

## 7. 抽帧检查（0% / 25% / 50% / 75% / 100%）

```powershell
$F='e:\wyn\hyperframes\tools\ffmpeg\bin\ffmpeg.exe'; $v='deliverables\01-coffee-sleep.mp4'
& $F -v error -ss <t> -i $v -frames:v 1 -y out\frames-01\<name>.png   # t = 0, 22.5, 45, 67.5, 89.9
```

| 进度 | 时间点 | 对应镜头（镜内位置） | 证据文件 | 观察结果 |
|---|---|---|---|---|
| 0% | 0.000 s | s01 开场书桌（起始帧） | `deliverables/frames-01/01-0s.png` | 非黑帧；书桌、咖啡杯、人物、标题「早上喝咖啡，上午确实很精神」首帧即完整显示（修复了 `first_frame_empty`）；无缺字、无溢出 |
| 25% | 22.500 s | s04 腺苷堆积（镜内 2.4 s / 7.3 s） | `deliverables/frames-01/02-22.5s.png` | 非黑帧；时钟+大脑+蓝色腺苷粒子+右侧手机图；标题/副标题/底部字幕胶囊完整可读，无豆腐块、无裁切 |
| 50% | 45.000 s | s06 咖啡因占位（镜内 10.3 s / 11.7 s） | `deliverables/frames-01/03-45s.png` | 非黑帧；5 个棕色咖啡因占据受体、3 个红色 × 受阻标记清晰、3 个蓝色腺苷悬在上方无法结合；手机内蓝灰月牙 + Zzz 不压描边（`text_over_line`/`contrast` 已修）；字幕完整 |
| 75% | 67.500 s | s09 建议板（镜内 5.6 s / 11.0 s） | `deliverables/frames-01/04-67.5s.png` | 非黑帧；三条建议（尽量上午喝 / 下午晚些时候少喝 / 敏感人群减量、提前喝）全部显示，字号 66 px 清晰，白板、图标、字幕胶囊无溢出 |
| 100% | 89.900 s | s12 片尾（镜内 4.5 s / 4.6 s） | `deliverables/frames-01/05-89.9s.png` | 非黑帧；落版标题「为什么咖啡喝完会睡不着？」+「生活知识科普 · 完」+ 蓝灰月亮/Zzz + 咖啡杯 + 片尾字幕，完整无截断 |

补充：额外抽取 12 张转场/入口帧（`deliverables/frames-01/b01…b12-*.png`：6.3 / 13.2 / 20.1 / 27.4 / 34.7 / 46.4 / 54.1 / 54.3 / 61.9 / 72.9 / 77.4 / 85.4 s）逐张目检，全部非空帧（最小 57 KB，为 s11 入口仅标题帧），标题与主插画在切镜首帧即在场，转场无白闪/黑闪；s08 在 54.1 s 与 54.3 s 的标题与图表标注不再重叠。

黑帧自动检测：

```powershell
& $F -hide_banner -nostats -i deliverables\01-coffee-sleep.mp4 -vf "blackdetect=d=0.1:pix_th=0.10" -af "silencedetect=noise=-35dB:d=0.6" -f null -
# exit code: 0；日志保存于 out\ffmpeg-audit-01.txt
# blackdetect 命中：0 处（无 black_start）
```

## 8. 音画同步验证（silencedetect 实测）

`silencedetect=noise=-35dB:d=0.6` 输出的静音段与本镜区间逐一对齐：每段静音都是"上一镜语音收尾 → 下一镜语音起声"的留白。

| 镜头 | 场景区间 (s) | 人声实际起 (s) | 起声相对镜首 (s) | 人声实际止 (s) | 收声相对镜尾 (s) | 字幕胶囊 |
|---|---|---|---|---|---|---|
| s01 | 0.0–6.3 | 0.000 | 0.00 | 5.108 | 1.19 前 | 0.2 s 起全程显示 |
| s02 | 6.3–13.2 | 6.390 | +0.09 | 12.012 | 1.19 前 | 0.35 s 起全程显示 |
| s03 | 13.2–20.1 | 13.294 | +0.09 | 18.942 | 1.16 前 | 0.3 s 起全程显示 |
| s04 | 20.1–27.4 | 20.191 | +0.09 | 26.227 | 1.17 前 | 0.2 s 起全程显示 |
| s05 | 27.4–34.7 | 27.497 | +0.10 | 33.465 | 1.24 前 | 0.3 s 起全程显示 |
| s06 | 34.7–46.4 | 34.783 | +0.08 | 45.180 | 1.22 前 | 0.2 s 起全程显示 |
| s07 | 46.4–54.1 | 46.497 | +0.10 | 52.840 | 1.26 前 | 0.3 s 起全程显示 |
| s08 | 54.1–61.9 | 54.185 | +0.09 | 60.711 | 1.19 前 | 0.3 s 起全程显示 |
| s09 | 61.9–72.9 | 61.985 | +0.09 | 71.617 | 1.28 前 | 0.2 s 起全程显示 |
| s10 | 72.9–77.4 | 72.996 | +0.10 | 76.237 | 1.16 前 | 0.25 s 起全程显示 |
| s11 | 77.4–85.4 | 77.484 | +0.08 | 84.181 | 1.22 前 | 0.3 s 起全程显示 |
| s12 | 85.4–90.0 | 85.497 | +0.10 | 88.558 | 1.44 前 | 0.3 s 起全程显示 |

结论：12 段语音均在切镜后 0.08–0.10 s 起声（≤3 帧），在切镜前 1.16–1.44 s 收声；镜头间 1.25–1.44 s 静音留白与每个镜头约 1 s 的尾部留白设计一致；字幕胶囊覆盖整句语音起止，无"先声后字""声已停字仍在跳"的错位。

## 9. 交付物清单

| 路径 | 说明 |
|---|---|
| `deliverables/01-coffee-sleep.mp4` | 成片（90.0 s，1920×1080，30 fps，H.264 + AAC），6,987,094 字节，SHA-256 见 §0 |
| `deliverables/report-01.md` | 本报告 |
| `deliverables/frames-01/` | 17 张抽帧 PNG（0/25/50/75/100% 五张 + 12 张转场入口帧） |
| `deliverables/frames-01/end-hold/` | 3 张结束定格帧：`s07-metabolism-end-53.9s.png`、`s08-residual-end-61.7s.png`、`s11-summary-end-85.2s.png`（§10） |
| `video-projects/01-coffee-sleep/` | 可复现工程（index.html、12 个 compositions/*.html、assets/audio/s01..s12.wav） |
| `video-projects/01-coffee-sleep/.hyperframes/artifacts/checks/66f1ac2d-5797-4425-939a-315fcb21def9.json` | 最终 check 原始报告 |
| `out/check-coffee-sleep-final.txt`、`out/render-coffee-05.log`、`out/ffmpeg-audit-01.txt` | 最终 check 输出、render 日志、ffmpeg 审计输出 |

## 10. 终帧复核（结束定格帧）与修复重渲染

### 10.1 时间点与镜头对应说明

请求中的 57s / 64s / 85s 对应的是**原分镜时长**（s07 50–58、s08 58–65、s11 81–86）；成片按真实配音重排后（§2），三镜实际区间为 **s07 46.4–54.1、s08 54.1–61.9、s11 77.4–85.4**。因此结束定格帧取各镜镜尾前一瞬（配音已收声、所有元素入场完毕）：**53.9s / 61.7s / 85.2s**。若按字面时间抽帧：57.0s 落在 s08（残留时间轴）、64.0s 落在 s09（建议板）、85.0s 落在 s11（总结，与 85.2s 同画面）。

### 10.2 首轮抽帧发现的问题（已修复）

```powershell
& $F -v error -ss 53.9 -i deliverables\01-coffee-sleep.mp4 -frames:v 1 -y out\frames-01-end\hold-53.9.png   # exit 0
# 61.7 / 85.2 同法；首轮产物亦抽了 57.0 / 64.0 / 85.0 用于比对
```

| 镜头 | 首轮定格帧观察 | 判定 |
|---|---|---|
| s07 代谢（53.9s） | 时钟、沙漏、"咖啡因逐渐减少"齐全；但 8 个棕色分子 stagger 全部淡出（最后一颗 5.6s 消失），**定格帧无分子** | 不满足"分子呈减少趋势" → 修复 |
| s08 残留（61.7s） | 四根棕色柱 + 傍晚小分子 + 月牙 Zzz 齐全；**无卧室元素** | 不满足"衔接夜晚卧室" → 修复 |
| s11 总结（85.2s） | 四个卡片（腺苷致困 / 咖啡因挡困 / 代谢需时间 / 按需饮用）+ 连接线 + 图标 + 字幕齐全，非空白 | 通过，未改 |

### 10.3 修复内容

- `compositions/s07-metabolism.html`：淡出选择器改为 `.s07-dot:nth-child(-n+5)`，保留 3 颗分子常驻定格 → 8→3 的减少趋势在定格帧可见。
- `compositions/s08-timeline.html`：时间轴末端（傍晚柱右侧）新增 `#s08-bedroom`（箭头 + 蓝灰床/枕头/被子/入睡小人 + "夜晚卧室"标注），月牙 Zzz 移至卧室上方；4.4s 起由左滑入定格。均沿用蓝/灰体系（#2F5F9E / #4A7FC1 / #7FA8DA / #6E86A3）。

### 10.4 重新 check + render

```powershell
.\hyperframes.cmd check video-projects\01-coffee-sleep --no-cache     # exit 0；out\check-coffee-sleep-06.txt
# 报告：.hyperframes\artifacts\checks\62aaebcb-efe4-4ee6-a463-79078c22ceab.json
# ok=True；lint 0 err / 12 warn(font_face_local_only)；runtime/layout/motion/contrast/craft/audio 均 0 err 0 warn
.\hyperframes.cmd render video-projects\01-coffee-sleep -o deliverables\01-coffee-sleep.mp4   # RENDER_EXIT=0；out\render-coffee-06.log
# 100% Render complete；0 条 blank-frame 警告；终端包装 exit 1（沙箱拦截 ~/.hyperframes、Intel ShaderCache 等外部写入，同 §5）
# ffprobe：90.000000 s / 1920x1080 / 30 fps / 2700 帧 / aac 48000 Hz stereo；7,005,764 字节
# blackdetect：0 命中；SHA-256：CDE3B7CB1EDF32400993B6963E5B97EDF02238C2E09D8E7572EF66DCA1F450CC
```

### 10.5 复验结果（重渲染后抽帧）

| 镜头 | 时间 | 复验产物 | 结论 |
|---|---|---|---|
| s07 代谢定格 | 53.9s | `deliverables/frames-01/end-hold/s07-metabolism-end-53.9s.png` | 时钟 + 沙漏 + 右侧 3 颗残留棕分子 + "咖啡因逐渐减少" + 完整标题/字幕；减少趋势可见 ✓ |
| s08 残留定格 | 61.7s | `deliverables/frames-01/end-hold/s08-residual-end-61.7s.png` | 四柱递减、傍晚柱上方 3 颗棕色残留分子、箭头指向蓝灰夜晚卧室（床/入睡小人/月牙/Zzz/"夜晚卧室"），与字幕无重叠 ✓ |
| s11 总结定格 | 85.2s | `deliverables/frames-01/end-hold/s11-summary-end-85.2s.png` | 下方链条示意四要素齐全（腺苷致困→咖啡因挡困→代谢需时间→按需饮用），图标/连接线/标题/字幕完整，非空白 ✓ |

三张定格帧无黑帧、无缺字、无溢出；抽帧 exit 0。

## 11. s07 右下角蓝色斜线排查与修复（复核问题 1）

- 现象：s07 定格帧右下角（字幕条右下方）有一条短蓝色斜线。
- 定性与根因：**不是转场装饰，是残留/错位元素**——时钟的蓝色分针 `#s07-min`（`#2F5F9E`）。原补间写作 `transformOrigin: "480px 620px"`，GSAP 对 SVG 元素把 px 原点按元素自身 bbox 解析而非画布坐标，导致指针绕错误支点旋转飞出钟面（时针 `#243447` 被字幕条盖住、分针露在右下角）；钟面内因此无指针。
- 修复：`compositions/s07-metabolism.html` 两条指针补间改用 `svgOrigin: "480 620"`（画布绝对坐标），指针绕钟心旋转：
  ```js
  tl.fromTo("#s07-hour", { rotation: 0, svgOrigin: "480 620" }, { rotation: 240, duration: 5.6, ease: "none" }, 0.6);
  tl.fromTo("#s07-min", { rotation: 0, svgOrigin: "480 620" }, { rotation: 1200, duration: 5.6, ease: "none" }, 0.6);
  ```
  其余镜头百分比原点（`50% 100%` 等）为 bbox 相对值，渲染帧已核验正常，未改。
- 重跑：`check --no-cache` exit 0（`out/check-coffee-sleep-07.txt`，报告 `d7ac243d-48d8-4f21-bbb5-bebbcd670ca6.json`，ok=True，0 error / 12 条 font warning）→ `render`（`out/render-coffee-07.log`，`RENDER_EXIT=0`，100% Render complete，0 条 blank-frame；终端包装 exit 1 同 §5）→ 成片 7,035,230 字节、90.000 s、blackdetect 0 命中、SHA-256 `EE2C7CE4…EF94EF`。
- 抽帧复验（exit 0）：`out/frames-01-end/s07-fix-47.6.png`（8 颗分子、指针在钟面内旋转中）、`s07-fix-49.0.png`、`s07-fix-53.9.png`（定格：时针+分针在钟面内、3 颗残留分子、右下角蓝线消失）；`deliverables/frames-01/end-hold/` 三张定格帧已用最终成片重新抽取覆盖。
