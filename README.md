# 砚山研习台

「砚山研习台」是独立于「砚山三模式漫游」的新插件，使用同一个 Obsidian 库中的题库 Markdown 文件。

## 三种设备入口

- 电脑端工作台保留精读、蒙题、考试三模式、主体区、辅助区和智能笔。
- iPad 端默认看复习，右侧提供本卡笔记和手写板。
- 手机端默认听复习，点击播放后按题目、选项和答案连续朗读，读完自动进入下一项。

三个入口共享这个插件自己的复习记录。题库原 Markdown 只读读取，插件不会修改原题文件。原有的「砚山三模式漫游」目录和数据不由本插件覆盖。

## 安装

### BRAT

On iPad, use BRAT with the repository address above. For manual installation, download the release asset whose name ends in `-plugin.zip`. Do not use GitHub's `Code > Download ZIP` archive. The release asset contains `manifest.json`, `main.js`, and `styles.css` at the archive root.

在 Obsidian 安装 BRAT，添加仓库 `vfjy12/yanshan-study-desk`，选择最新版本。

### 手动安装

把 `main.js`、`manifest.json` 和 `styles.css` 放进库的 `.obsidian/plugins/yanshan-study-desk/`，在 Obsidian 设置中的第三方插件里启用「砚山研习台」。

## 题库格式

插件按当前库的 `题库/` 目录读取 Markdown。题目文件使用 YAML 中的 `note_type: question`、`question_id`、`paper_id`、`paper_title`、`region`、`year`、`question_no`、`module` 或 `major_module`。题目正文支持普通文字、HTML 图片和 Markdown 图片。答案和解析从 `?` 或 `答案` 段落开始分到翻面内容。

## 本地保存

工作台进度保存在插件自己的 `data.json`。手写板、PDF 标注和网页 Markdown 资料保存在插件自己的本地附件库。保存采用版本号检查，发现另一个设备已经写入时不会覆盖对方进度。

## 开发检查

```powershell
node build.cjs
node --check main.js
```

本版本在独立 Chrome 环境验证了电脑端浮窗、电脑端三模式、iPad 尺寸下的手写与自评、手机尺寸下的朗读自动续播与暂停，以及真实题库的 120 道题和 218 张图片解析。

## 说明

语音复习使用设备或浏览器提供的中文语音。浏览器可能选择联网语音，具体取决于设备设置。
