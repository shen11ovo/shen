# 启动说明（交付版）

本项目是本地静态网站，不需要数据库、账号、服务器或密钥。网页功能使用浏览器 LocalStorage 保存数据；Node.js 仅用于运行健康检查和测试脚本。

## 1. 安装与准备

1. 准备一台 Windows 10/11 电脑和现代浏览器（Edge、Chrome 或 Firefox）。
2. 如需运行检查脚本，安装 Node.js 18 或更高版本。在 PowerShell 执行 `node --version`，能显示版本号即安装成功。
3. 将完整项目文件夹复制到本机任意普通目录。不要只复制 `index.html`，还需要 `style.css`、`script.js`、`notice-core.js`、`notice-tools.js`、`scripts/`、`docs/` 和 `AGENTS.md`。
4. 本项目没有必填配置项，不需要创建 `.env`；不要把口令或密钥写入项目文件。

## 2. 安装提交前钩子（仅需要提交代码时）

在项目根目录打开 PowerShell，执行：

```powershell
node scripts/install-hooks.js
```

预期输出为 `HOOK INSTALL PASS core.hooksPath=.githooks`。只演示网页、不提交代码时，此步骤可以跳过。

## 3. 健康检查

仍在项目根目录执行：

```powershell
node scripts/health-check.js
node scripts/quality-gate.js
```

预期看到 `HEALTH CHECK PASS ready-for-local-demo` 和 `QUALITY GATE PASS all-checks`。若 Node.js 未安装，只能直接打开网页演示，不能运行脚本检查。

## 4. 启动网页

1. 双击项目根目录的 `index.html`，或右键选择浏览器打开。
2. 页面显示“通知公告工作台”、预置通知和“读者工作台 / 发布通知 / 公告助手 / 10 条对照表”页签，即启动成功。
3. 按第 2 次报告的主路径演示：发布通知 → 生成类别与摘要 → 发布 → 订阅讲座 → 搜索 → 打开详情并标记已读 → 刷新页面确认数据仍在。

## 5. 停止与数据说明

关闭浏览器标签页或窗口即可停止。通知、订阅、已读和工具调用摘要保存在当前浏览器的 LocalStorage 中；清除浏览器站点数据或使用另一浏览器时，新增数据不会自动带过去。页面右上角“恢复示例数据”会先要求确认，再清除本机新增数据。
