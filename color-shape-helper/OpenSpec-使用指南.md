# OpenSpec - Spec-Driven Development 框架介紹

## 什麼是 OpenSpec？

**OpenSpec** 是 Fission-AI 開發的一個規格驅動開發（Spec-Driven Development）框架，旨在協助人類與 AI 編碼助手在撰寫任何程式碼之前，先就「要建構什麼」達成共識。

### 核心理念
- **規格優先**: 在寫程式碼前先定義清楚的需求規格
- **人機協作**: 讓人類和 AI 助手能夠基於相同的規格文件協作
- **變更追蹤**: 系統化地管理功能提案和變更
- **結構化格式**: 使用特定的 Markdown 格式描述需求和場景

---

## 專案結構

```
openspec/
├── project.md              # 專案特定脈絡
├── AGENTS.md               # AI 助手指令
├── specs/                  # 當前已部署的功能規格
│   └── [capability]/       # 單一專注的功能模組
│       ├── spec.md         # 需求與場景（做什麼、為什麼）
│       └── design.md       # 技術設計（如何做，可選）
└── changes/                # 提議的變更
    ├── [change-name]/      # 描述性的變更識別碼
    │   ├── proposal.md     # 為什麼、是什麼、影響
    │   ├── tasks.md        # 實作檢查清單
    │   ├── design.md       # 技術決策（可選）
    │   └── specs/          # 完整的未來狀態
    │       └── [capability]/
    │           └── spec.md # 乾淨的 Markdown（無 diff 語法）
    └── archive/            # 已完成的變更
        └── YYYY-MM-DD-[name]/
```

---

## 核心概念

### 1. Specs（規格）- 當前真相
位於 `openspec/specs/` 下，代表**已建構**的功能：

**spec.md 格式**:
```markdown
# [功能名稱] Specification

## Purpose
[功能的目的和範圍]

## Requirements
### Requirement: [需求名稱]
系統 SHALL [必須做的事情]。

#### Scenario: [場景描述]
- **GIVEN** [初始狀態]（可選）
- **WHEN** [條件或觸發]
- **THEN** [預期結果]
- **AND** [額外的結果或條件]
```

### 2. Changes（變更）- 提議的修改
位於 `openspec/changes/` 下，代表**應該變更**的內容：

**proposal.md 格式**:
```markdown
## Why
[1-2 句話說明問題或機會]

## What Changes
- [變更項目列表]
- [用 **BREAKING** 標記破壞性變更]

## Impact
- 受影響的規格: [列出功能]
- 受影響的程式碼: [關鍵檔案/系統]
```

**tasks.md 格式**:
```markdown
## 1. Implementation
- [ ] 1.1 建立資料庫 schema
- [ ] 1.2 實作 API 端點
- [ ] 1.3 新增前端元件
- [ ] 1.4 撰寫測試
```

### 3. Spec Delta（規格差異）
在變更提案中的 `specs/[capability]/spec.md` 使用特殊標記描述變更：

```markdown
## ADDED Requirements
### Requirement: 新功能
系統 SHALL 提供...

#### Scenario: 成功案例
- **WHEN** 使用者執行動作
- **THEN** 預期結果

## MODIFIED Requirements
### Requirement: 現有功能
[完整的修改後需求]

## REMOVED Requirements
### Requirement: 舊功能
**Reason**: [為什麼移除]
**Migration**: [如何處理]

## RENAMED Requirements
- FROM: `### Requirement: 舊名稱`
- TO: `### Requirement: 新名稱`
```

---

## 使用流程

### 1. 初始化專案

```bash
# 在專案根目錄執行
openspec init

# 或指定路徑
openspec init /path/to/project
```

這會建立：
- `openspec/` 目錄結構
- `AGENTS.md` - AI 助手指令
- `project.md` - 專案脈絡範本
- `CLAUDE.md` 或 `.cursor/commands/` - AI 工具整合（互動式選擇）

### 2. 探索現有狀態

```bash
# 列出所有規格
openspec spec list
openspec spec list --long

# 列出進行中的變更
openspec list
openspec change list

# 查看特定項目
openspec show <spec-or-change-name>
openspec show <name> --json

# 互動式選擇
openspec show
```

### 3. 建立變更提案

**命名規範**: 使用動詞開頭的 kebab-case
- `add-two-factor-auth`
- `update-login-flow`
- `remove-legacy-api`
- `refactor-user-service`

**手動建立**:
```bash
CHANGE=add-two-factor-auth

# 建立目錄結構
mkdir -p openspec/changes/$CHANGE/specs/auth

# 建立 proposal.md
cat > openspec/changes/$CHANGE/proposal.md << 'EOF'
## Why
需要增強帳戶安全性，防止未授權存取。

## What Changes
- 在登入流程中新增 OTP 驗證步驟
- 在使用者設定中新增 2FA 偏好設定

## Impact
- 受影響的規格: auth, user-profile
- 受影響的程式碼: AuthService, LoginController
EOF

# 建立 tasks.md
cat > openspec/changes/$CHANGE/tasks.md << 'EOF'
## 1. Implementation
- [ ] 1.1 實作 OTP 生成服務
- [ ] 1.2 整合 OTP 驗證至登入流程
- [ ] 2.1 更新使用者資料表以儲存 2FA 偏好
EOF

# 建立 spec delta
cat > openspec/changes/$CHANGE/specs/auth/spec.md << 'EOF'
## ADDED Requirements
### Requirement: Two-Factor Authentication
系統 MUST 在登入時要求第二因素驗證。

#### Scenario: OTP 必要
- **WHEN** 使用者提供有效憑證
- **THEN** 需要 OTP 挑戰
- **AND** OTP 有效期為 5 分鐘
EOF
```

### 4. 驗證變更

```bash
# 驗證特定變更
openspec validate add-two-factor-auth

# 嚴格模式（推薦）
openspec validate add-two-factor-auth --strict

# 驗證所有變更
openspec validate --changes

# 驗證所有規格
openspec validate --specs

# 驗證全部
openspec validate --all

# JSON 輸出
openspec validate --all --json
```

**驗證項目**:
- ✅ 必要檔案存在（proposal.md, tasks.md）
- ✅ Delta 標題格式正確（`## ADDED Requirements` 等）
- ✅ Requirement 格式正確（`### Requirement:` + SHALL 陳述）
- ✅ Scenario 格式正確（`#### Scenario:` + WHEN/THEN/AND）
- ⚠️ 沒有 delta 內容會發出警告

### 5. 查看變更詳情

```bash
# 查看完整變更
openspec show add-two-factor-auth

# 只看 deltas
openspec show add-two-factor-auth --deltas-only

# JSON 格式
openspec show add-two-factor-auth --json --deltas-only
```

### 6. 實作變更

根據 `tasks.md` 中的檢查清單實作功能，AI 助手會：
- 讀取 proposal 和 spec deltas
- 按照 tasks 逐步實作
- 標記完成的任務

### 7. 歸檔變更

當實作完成並部署後：

```bash
# 歸檔變更
openspec archive add-two-factor-auth

# 跳過確認
openspec archive add-two-factor-auth --yes
```

這會：
1. 將 delta 套用到對應的 `specs/` 檔案
2. 將變更移動到 `changes/archive/YYYY-MM-DD-add-two-factor-auth/`
3. 更新或建立規格檔案

---

## CLI 指令速查

### 基本指令

```bash
# 初始化
openspec init [path]

# 列出項目
openspec list                    # 列出變更
openspec spec list              # 列出規格
openspec spec list --long       # 詳細列表

# 顯示內容
openspec show <name>            # 自動偵測類型
openspec show                   # 互動式選擇
openspec show <name> --json     # JSON 格式

# 驗證
openspec validate <name>        # 驗證特定項目
openspec validate --all         # 驗證全部
openspec validate --changes     # 只驗證變更
openspec validate --specs       # 只驗證規格
openspec validate --strict      # 嚴格模式

# 歸檔
openspec archive <change-name>  # 歸檔變更
openspec archive <name> -y      # 跳過確認

# 更新
openspec update [path]          # 更新指令檔案
```

### 進階選項

```bash
# 類型指定
--type change|spec              # 明確指定類型

# 輸出控制
--json                          # JSON 格式輸出
--deltas-only                   # 只顯示 deltas
--requirements                  # 只顯示需求
--no-interactive                # 非互動模式

# 驗證控制
--strict                        # 嚴格驗證模式
OPEN_SPEC_INTERACTIVE=0         # 環境變數控制互動性
```

---

## 規格撰寫規範

### 需求陳述（SHALL/MUST）

```markdown
### Requirement: User Authentication
系統 SHALL 在成功登入時核發 JWT token。

### Requirement: Data Validation
API MUST 驗證所有輸入參數。
```

**關鍵字**:
- **SHALL/MUST**: 規範性需求（必須）
- 避免使用 should/may 除非有意為非規範性

### 場景格式

```markdown
#### Scenario: 有效憑證登入
- **GIVEN** 使用者尚未登入
- **WHEN** 提交有效的使用者名稱和密碼
- **THEN** 回傳 JWT token
- **AND** token 有效期為 24 小時
- **AND** 記錄登入事件
```

**關鍵字用法**:
- **GIVEN**: 初始狀態（可選）
- **WHEN**: 條件或觸發
- **THEN**: 預期結果
- **AND**: 額外的結果或條件

### 常見錯誤

❌ **錯誤格式**:
```markdown
- **Scenario: User login**        # 不要用 bullet
**Scenario**: User login          # 不要用粗體冒號
### Scenario: User login          # 錯誤的標題層級
```

✅ **正確格式**:
```markdown
#### Scenario: User login
- **WHEN** valid credentials provided
- **THEN** return JWT token
```

---

## AI 助手整合

### Claude Code

執行 `openspec init` 後選擇 "Claude Code"，會在 `CLAUDE.md` 中加入：

```markdown
<!-- OPENSPEC:START -->
# OpenSpec Instructions

Instructions for AI coding assistants using OpenSpec for spec-driven development.

## TL;DR Quick Checklist
- Search existing work: `openspec spec list --long`, `openspec list`
- Decide scope: new capability vs modify existing capability
- Pick a unique `change-id`: verb-led kebab-case
- Scaffold: `proposal.md`, `tasks.md`, optional `design.md`, and spec deltas
- Validate with `openspec validate [change-id] --strict`
- Request approval before implementation
<!-- OPENSPEC:END -->
```

### 工作流程（與 AI 協作）

```text
你: 建立一個 OpenSpec 變更提案，新增依角色和團隊的個人檔案搜尋篩選器

AI: 我會建立變更提案 add-profile-filters
    *建立 openspec/changes/add-profile-filters/*
    *生成 proposal.md, tasks.md, spec deltas*

你: 規格看起來不錯，開始實作這個變更

AI: 我會執行 add-profile-filters 中的任務
    *實作 openspec/changes/add-profile-filters/tasks.md 中的任務*
    *標記完成: Task 1.1 ✓, Task 1.2 ✓...*

你: 請歸檔這個變更

AI: 我會歸檔 add-profile-filters 變更
    *執行: openspec archive add-profile-filters*
    ✓ 變更已成功歸檔。規格已更新。準備進行下一個功能！
```

---

## 最佳實踐

### 1. 變更命名
- ✅ 使用動詞開頭: `add-`, `update-`, `remove-`, `refactor-`
- ✅ 使用 kebab-case: `add-two-factor-auth`
- ✅ 保持描述性且簡潔
- ❌ 避免模糊名稱: `fix-1`, `update`

### 2. 決策樹：何時建立變更提案？

```text
新請求？
├─ 修復恢復規格行為的 bug？ → 直接修復
├─ 錯字/格式/註解？ → 直接修復
├─ 新功能/能力？ → 建立提案
├─ 破壞性變更？ → 建立提案
├─ 架構變更？ → 建立提案
└─ 不確定？ → 建立提案（更安全）
```

### 3. 驗證習慣
- 總是使用 `--strict` 模式進行全面檢查
- 在提交前驗證變更
- 使用 `--json` 輸出進行除錯

### 4. 文件維護
- 保持 `project.md` 更新專案脈絡
- 在 `proposal.md` 中清楚說明變更理由
- 標記破壞性變更為 **BREAKING**

### 5. 除錯技巧

```bash
# 檢查 delta 解析
openspec show <change> --json --deltas-only | jq '.deltas'

# 檢查特定需求
openspec show <spec> --json -r 1

# 全文搜尋需求
rg -n "Requirement:|Scenario:" openspec/specs
rg -n "^#|Requirement:" openspec/changes
```

---

## 常見問題排解

### 驗證失敗：找不到 delta

**問題**: `No deltas found in change`

**解決方案**:
1. 確保 `openspec/changes/{id}/specs/` 存在且有 `.md` 檔案
2. 使用正確的 delta 標題：
   - `## ADDED Requirements`
   - `## MODIFIED Requirements`
   - `## REMOVED Requirements`
   - `## RENAMED Requirements`
3. 每個需求必須包含至少一個 `#### Scenario:` 區塊
4. 執行 `openspec show {id} --json --deltas-only` 檢查解析結果

### 場景格式警告

**問題**: "Scenarios must use '#### Scenario:' headers"

**解決方案**:
```markdown
# ❌ 錯誤
### Requirement: Login
- **WHEN** user submits credentials
- **THEN** return token

# ✅ 正確
### Requirement: Login

#### Scenario: Valid credentials
- **WHEN** user submits credentials
- **THEN** return token
```

---

## 相關資源

- **GitHub**: https://github.com/Fission-AI/OpenSpec
- **核心概念**: Spec-driven development (規格驅動開發)
- **Trust Score**: 4.1
- **程式碼範例**: 126+ snippets

---

## 總結

OpenSpec 透過結構化的規格管理，讓開發團隊（人類和 AI）能夠在實作前達成清晰的共識，減少誤解，提高開發效率和程式碼品質。

### 核心優勢

1. **清晰溝通**: 使用標準化格式描述需求，避免誤解
2. **變更可追蹤**: 所有功能變更都有完整的提案和歷史記錄
3. **AI 友善**: 結構化格式讓 AI 助手能準確理解和執行任務
4. **驗證機制**: 內建驗證工具確保規格格式正確
5. **漸進式採用**: 可以從小範圍開始，逐步擴展到整個專案

### 快速開始三步驟

1. **初始化**: `openspec init`
2. **建立提案**: 使用 `openspec/changes/` 目錄建立變更提案
3. **驗證實作**: `openspec validate --strict` 確保規格正確

OpenSpec 將規格文件從靜態的參考資料轉變為開發流程的核心驅動力，是現代 AI 輔助開發時代的最佳實踐工具。
