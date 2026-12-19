# Humanoit 简体中文语言包

本 fork 的默认分支是 `i18n`，基于 [azakhary/humanoit](https://github.com/azakhary/humanoit) 的正式版 `main`。汉化覆盖项目启动器、连接与安装提示、编辑器主要面板、设置和导出等界面。部分高级工具、服务端消息、独立授权页及原始许可文本仍显示英文。

## 本地启动

使用 Node.js 22.12 或更高版本，在终端中运行以下命令。

```sh
git clone https://github.com/l3onhardt/humanoit.git
cd humanoit
npm ci
npm run dev
```

在第二个终端进入同一个仓库目录，运行 `npm run companion`。保持两个终端运行，用桌面版 Chrome 或 Edge 打开 [项目首页](http://localhost:5848/)。也可按[原版安装说明](../README.md#run-locally)使用带本地工具安装流程的 Companion。

中文浏览器首次打开会使用简体中文。项目首页、“Humanoit Companion”连接窗口和“设置”窗口都有语言选择器。切换立即生效，浏览器会保存偏好。首次连接请核对弹窗中的地址，选择 **Allow connection**。下载角色文件前，请阅读各资源提供方的条款。

## 同步作者更新

[同步工作流](https://github.com/l3onhardt/humanoit/actions/workflows/sync-upstream.yml) 每天 UTC 02:17 检查作者的 `main`，也可以手动运行。它只对本 fork 的 `main` 做快进更新。若分支历史分叉，工作流会报错并保留两个分支的提交。GitHub 可能暂停长期无活动仓库的定时任务，可从 Actions 页面恢复。

在 [比较页面](https://github.com/l3onhardt/humanoit/compare/i18n...main) 查看新版本。维护者可在本 fork 内创建以 `i18n` 为目标、以 `main` 为来源的合并请求，检查翻译和测试后选择 **Create a merge commit**，保留上游历史。

在本地直接合并时，先提交自己的编辑，再运行以下命令。

```sh
git switch i18n
git pull --ff-only origin i18n
git fetch origin main
git merge origin/main
```

如有冲突，在合并中保留上游功能和语言入口。运行 `npm ci`、`npm run test:public` 和 `npm run build:web`，确认结果后用 `git push origin i18n` 发布。需要手动获取作者最新代码时，首次添加 `git remote add upstream https://github.com/azakhary/humanoit.git`，之后运行 `git fetch upstream main` 和 `git merge upstream/main` 即可。

## 维护翻译

[简体中文词典](../src/i18n/zh-CN.json) 使用完整英文文案作为键。缺少译文时显示英文。数字、文件大小等动态内容使用 `{1}`、`{2}` 占位符，匹配规则在 [语言模块](../src/i18n/index.js) 中。新增语言时，在同目录添加 JSON 词典并注册到 `languages`。使用 `translate="no"` 标注用户内容，控件逻辑使用稳定 ID。
