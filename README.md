# 豆格工坊 · 把照片变成拼豆图纸

把一张图拖进窗口，选好格数和颜色，就能看到每格放哪种豆子、每种颜色要备多少颗。拼到一半还可以勾选进度，留着下次接着拼。

## 下载

| 想做什么 | 选哪个包 | 解压后打开 |
| --- | --- | --- |
| 直接做图纸 | [Windows 离线版](https://github.com/bladxjocund-creator/douge-studio/raw/refs/heads/main/DougeStudio-Windows.zip) | `豆格工坊.exe` 或 `豆格工坊.html` |
| 看代码或改功能 | [项目源码](https://github.com/bladxjocund-creator/douge-studio/raw/refs/heads/main/DougeStudio-Source.zip) | `BeadStudio/src/`，另附可运行的 `outputs/豆格工坊.html` |

点击上方链接下载并完整解压。只想用浏览器的话，也可以下载 [单文件离线版](豆格工坊.html)，保存后用新版 Edge 或 Chrome 打开。GitHub 文件页只展示代码。

## 先试试「草莓小橘」

<img src="preview.png" width="960" alt="草莓小橘的拼豆预览。左侧设置图纸尺寸和色卡，右侧按颜色统计用豆数量。">

内置示例是 **36 × 36 格、13 色、895 颗**。点清单里的 **A6**，画布会高亮 257 颗杏橙色豆子的位置。再点一次就能恢复全图。切到「色号图纸」，用滚轮放大，看看每格的编号。

- **换成自己的图片**　导入 JPG、PNG 或 WebP，选用 MARD 221 色或 291 色参考色卡。宽、高各支持 1 到 120 格。先调尺寸和配色，再用画笔或橡皮修细节。
- **准备材料**　导出带坐标的 PNG 色号图纸和 CSV 用豆清单。屏幕颜色与实物可能有差异，备料前请核对实物色卡。
- **分享作品**　可导出透明成品图、竖版海报或 9 秒无声竖屏 MP4。视频为模拟拼制过程，需浏览器支持 WebCodecs 和 H.264 编码。

[完整使用说明](使用说明.txt) · [可编辑示例](草莓小橘-工程.douge) · [用豆清单](草莓小橘-用豆清单.csv)

## 打开与保存

Windows 启动器未做代码签名。它把内嵌页面写到 `%LOCALAPPDATA%\DougeStudio`，优先用已安装的 Edge 或 Chrome 打开独立窗口。若系统提示未知发布者，可以直接用浏览器打开 HTML，无需运行 EXE。两种入口都在本机处理图片，无需登录。

**关闭前记得保存。** `Ctrl + S` 将作品存入当前浏览器。更换浏览器、打开路径或版本后可能看不到之前的存档。要长期保存，请在「导出图纸」中选择「可编辑工程文件」。把 `.douge` 文件拖回窗口即可继续编辑。工程文件含导入的原图，分享前请检查内容。

## 从源码构建

此仓库将各模块平铺在根目录，独立源码包按功能分目录组织。使用源码包时请按包内的 README 构建。直接克隆本仓库后，在根目录打开终端，使用 Node.js 生成单文件网页和启动器图标。无需安装 npm 依赖。

```sh
node build.cjs
```

生成的网页位于 `outputs/豆格工坊.html`。如需生成 `outputs/豆格工坊.exe`，请在有 .NET Framework 4.x C# 编译器的 Windows 电脑上继续运行以下命令。

```powershell
powershell.exe -NoProfile -File .\build.ps1
```

从 [图片转色号](convert.js)、[画布绘制](render.js)、[文件读写](files.js) 或 [视频编码](video.js) 开始读代码。修改源码后重新构建，直接编辑生成的 HTML 会在下次构建时被覆盖。

## 色卡来源

MARD 参考色卡取自 HansBug 的 [pindou-color-data](https://github.com/HansBug/pindou-color-data)。[色卡来源与 MIT 声明](palette-source.txt) 已嵌入离线页面。该声明仅适用于色卡数据。

