# 健康检查与故障演练

健康检查命令为：

```powershell
node scripts/health-check.js
```

检查范围为交付所需的静态文件、Node.js 版本和核心发布接口。`notice-tools.js` 是公告问答页的本地依赖；缺失时网页无法调用受控检索工具。

故障演练命令为：

```powershell
node scripts/fault-drill.js
```

该脚本依次执行正常健康检查、以 `VC02_SIMULATE_MISSING=notice-tools.js` 模拟本地依赖缺失、恢复环境后的健康检查。模拟只影响子进程，不删除、移动或修改项目文件。预期故障输出为 `HEALTH FAIL missing-files=notice-tools.js mode=simulated`；恢复后输出为 `HEALTH CHECK PASS ready-for-local-demo`。
