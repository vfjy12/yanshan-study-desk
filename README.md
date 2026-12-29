# 砚山研习台

「砚山研习台」是独立于「砚山三模式漫游」的新插件，使用同一个 Obsidian 库中的题库 Markdown 文件。

## 三种设备入口

- 电脑端工作台保留精读、蒙题、考试三模式、主体区、辅助区和智能笔。
- iPad 端默认看复习，右侧提供本卡笔记和手写板。
- 手机端默认听复习，点击播放后按题目、选项和答案连续朗读，读完自动进入下一项。

三个入口共享这个插件自己的复习记录。题库原 Markdown 只读读取，插件不会修改原题文件。原有的「砚山三模式漫游」目录和数据不由本插件覆盖。

## 安装

### iPad 用 BRAT 安装

1. 在 iPad 的 Obsidian 打开要学习的库，确认已启用 BRAT。
2. 用 iPad 相机扫下方二维码，选择在 Obsidian 中打开。也可以在 BRAT 设置里点「添加测试版插件」，填入 `vfjy12/yanshan-study-desk`。
3. 选择「Latest／最新版本」，点「添加插件」。安装完成后，在第三方插件中启用「砚山研习台」。
4. 打开命令面板，搜索「平板看复习」。

![用 iPad 扫码打开 BRAT 安装窗口](docs/brat-ipad.png)

如果之前提示缺少 manifest.json，请关闭旧的安装窗口再试一次。若已在 BRAT 列表中，可用 BRAT 的重新安装命令选择这个仓库。无需删除已有插件数据。公开仓库通常无需填写令牌。

### 手动安装

从[最新发布页](https://github.com/vfjy12/yanshan-study-desk/releases/latest)下载以 `-plugin.zip` 结尾的附件，解压后把 `main.js`、`manifest.json` 和 `styles.css` 直接放进库的 `.obsidian/plugins/yanshan-study-desk/`，在 Obsidian 设置中的第三方插件里启用「砚山研习台」。GitHub 的 Source code 压缩包仅供开发使用。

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

### BRAT 发布检查

发布时先建草稿，把 `manifest.json`、`main.js`、`styles.css` 分别作为附件上传，再附上手动安装包。BRAT 按文件名读取独立附件，不会解压 ZIP。用下面的命令核对发布标签、移动端标记和三个附件与本地构建的校验值。草稿通过检查后再公开。

```powershell
gh release view v0.1.2 --repo vfjy12/yanshan-study-desk --json tagName,assets | node check-release.cjs
```

发布新版本时，将命令中的标签换成对应版本。

## 说明

语音复习使用设备或浏览器提供的中文语音。浏览器可能选择联网语音，具体取决于设备设置。
