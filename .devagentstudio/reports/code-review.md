# 代码审查报告

## 审查结论

- 状态：已完成
- 结论：发现 3 个需要处理的问题。
- 问题总数：3
- 审查模式：全量审查
- 实际审查文件数：14
- 跳过文件数：0

## 扫描汇总

| 范围 | 扫描根目录 | 状态 | 文件总数 |
| --- | --- | --- | ---: |
| 前端 | `frontend` | 已完成 | 3 |
| 后端 | `backend/src/main/java` | 已完成 | 11 |

**前后端扫描文件总数：14**

## 扫描提示

- 前端 Skill 仅包含 npm 依赖版本规则（axios/form-data/qs），因此仅扫描了 package.json、pnpm-lock.yaml、pnpm-workspace.yaml 三个依赖清单文件；node_modules 与敏感文件已全部排除。

## 问题详情

### 1. axios 依赖版本低于安全基线 1.15.0

- 严重级别：高风险
- 规则 ID：`frontend-code-scan/axios`
- 范围：前端
- 文件位置：`frontend/package.json:23`
- 说明：dependencies 中声明 axios 为 ^1.3.6，版本区间起点 1.3.6 处于风险范围 [1.0.0, 1.15.0)；当前 pnpm-lock.yaml 解析到 axios@1.20.0 虽已在安全范围，但 package.json 允许回退到 1.15.0 以下版本，存在版本风险。

### 2. 间接依赖 form-data 版本低于安全下限 2.5.4

- 严重级别：高风险
- 规则 ID：`frontend-code-scan/form-data`
- 范围：前端
- 文件位置：`frontend/pnpm-lock.yaml:1767`
- 说明：pnpm-lock.yaml 中解析出 form-data@2.3.2，属于低于 2.5.4 的风险版本（另一处 form-data@4.0.6 处于安全范围 [4.0.4, 4.0.0 以上)）。该包为间接依赖，需通过 pnpm overrides 统一锁定。

### 3. qs 依赖版本低于安全基线 6.14.1

- 严重级别：中风险
- 规则 ID：`frontend-code-scan/qs`
- 范围：前端
- 文件位置：`frontend/pnpm-lock.yaml:2881`
- 说明：dependencies 中声明 qs 为 ^6.11.1，且 pnpm-lock.yaml 解析出 qs@6.5.5，两者均低于安全下限 6.14.1（另一个 qs@6.16.0 为安全版本），需统一升级或通过 pnpm overrides 锁定到 6.14.1。
