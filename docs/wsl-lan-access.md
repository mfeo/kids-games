# 在區域網路中開放遊戲（WSL2 + Windows）

讓平板、手機或其他電腦連到本機執行中的遊戲伺服器，例如把注音牆開在 iPad 上給小孩玩。

適用環境：Windows 上的 `WSL2`（Windows Subsystem for Linux 第 2 版，Linux 跑在獨立網路命名空間中的虛擬機裡）。

---

## 快速版

伺服器已在 WSL 中跑起來後，在**系統管理員 PowerShell** 貼上以下這行，把開頭的 `8081` 換成你的 port：

```powershell
$p=8081; Get-NetConnectionProfile -InterfaceIndex (Get-NetRoute -DestinationPrefix 0.0.0.0/0 | Sort-Object RouteMetric | Select-Object -First 1).InterfaceIndex | Set-NetConnectionProfile -NetworkCategory Private; New-NetFirewallHyperVRule -Name "WSL-$p" -DisplayName "WSL $p" -Direction Inbound -VMCreatorId '{40E0AC32-46A5-438A-A0B2-2B479E8F2E90}' -Protocol TCP -LocalPorts $p -Action Allow; New-NetFirewallRule -DisplayName "WSL $p" -Direction Inbound -Protocol TCP -LocalPort $p -Action Allow -Profile Private
```

不需要重啟 WSL 或 Windows，立即生效。接著從其他裝置開 `http://<WSL的IP>:<port>`。

---

## 為什麼需要兩道防火牆規則

鏡像網路模式（`networkingMode=Mirrored`，設定在 Windows 使用者目錄的 `%USERPROFILE%\.wslconfig`）下，從外部裝置進來的連線要**依序穿過兩道彼此獨立的防火牆**，兩道都放行才連得通：

| 層級 | 管什麼 | 用哪個 cmdlet |
|------|--------|---------------|
| `Hyper-V 防火牆` | 虛擬機／WSL 這一側的流量 | `*-NetFirewallHyperVRule` |
| `Windows Defender 防火牆`（主機） | 實體網卡上的流量 | `*-NetFirewallRule` |

只設其中一道是最常見的失敗原因。

指令中的 `VMCreatorId` 是 `{40E0AC32-46A5-438A-A0B2-2B479E8F2E90}`，這是 WSL 的固定識別碼，不是每台機器獨有的值，照抄即可。

### 關於 Public / Private

`NetworkCategory` 是 Windows 對目前連線網路的信任分類。`Public`（公用網路）政策最嚴格，部分規則不生效；家用路由器可安全地設為 `Private`（私人網路）。

快速版裡不用手打網路名稱：`Get-NetRoute -DestinationPrefix 0.0.0.0/0` 取得持有**預設路由**（所有非本地流量的出口）的介面，也就是目前實際上網用的那張網卡，再把它的設定檔交給 `Set-NetConnectionProfile`。這樣就不會連 VPN 或虛擬網卡的設定檔一起改掉。多筆預設路由時以 `RouteMetric`（路由成本，越小越優先）排序取第一筆。

若不想改網路分類，就把主機規則的 `-Profile Private` 改成 `-Profile Any`。代價是這個 port 在日後連到任何公共 Wi-Fi 時也會開著。

---

## 查詢

```powershell
# 查目前網路的分類與介面
Get-NetConnectionProfile | Select-Object Name,InterfaceAlias,NetworkCategory

# 查 Hyper-V 防火牆的預設進入動作（預設為 Block）
Get-NetFirewallHyperVVMSetting -PolicyStore ActiveStore |
  Select-Object Name,DefaultInboundAction,DefaultOutboundAction

# 查單一 Hyper-V 規則的細節
Get-NetFirewallHyperVRule -Name "WSL-8081" |
  Select-Object Name,Enabled,Direction,Action,Protocol,LocalPorts,RemoteAddresses

# 列出自訂的 Hyper-V 規則（濾掉系統內建的）
Get-NetFirewallHyperVRule | Where-Object { $_.Name -like "WSL-*" } |
  Select-Object Name,DisplayName,Direction,Action,Enabled

# 查主機防火牆規則
Get-NetFirewallRule -DisplayName "WSL 8081" |
  Select-Object DisplayName,Enabled,Direction,Action,Profile

# 查主機防火牆各設定檔是否啟用
Get-NetFirewallProfile | Select-Object Name,Enabled,DefaultInboundAction
```

在 WSL 這一側確認伺服器有對外監聽（要看到 `*:<port>` 或 `0.0.0.0:<port>`，不是 `127.0.0.1:<port>`）：

```bash
ss -ltn | grep 8081
ip -4 addr show scope global | grep -oP 'inet \K[\d.]+'   # 取得 WSL 的 IP
```

---

## 清除

```powershell
# 刪除主機防火牆規則
Remove-NetFirewallRule -DisplayName "WSL 8081"

# 刪除 Hyper-V 防火牆規則
Remove-NetFirewallHyperVRule -Name "WSL-8081"

# 網路分類改回公用（若當初改過）
Get-NetConnectionProfile -InterfaceIndex (Get-NetRoute -DestinationPrefix 0.0.0.0/0 | Sort-Object RouteMetric | Select-Object -First 1).InterfaceIndex | Set-NetConnectionProfile -NetworkCategory Public
```

---

## 排查

依序測，第一個失敗的環節就是問題所在。

**1. 伺服器有綁 `0.0.0.0` 嗎**（WSL 內）

```bash
ss -ltn | grep 8081
```

看到 `127.0.0.1:8081` 表示只綁 loopback，外部一定連不到，要改伺服器的監聽設定。以本專案多數遊戲使用的 `serve`（靜態檔案伺服器）為例，它預設就綁 `0.0.0.0`；要明確指定則用 `-l`（listen URI，會**取代**預設值，所以 port 要寫在 URI 裡，不能再配 `-p`）：

```bash
bunx serve . -l tcp://0.0.0.0:8081
```

**2. WSL 內部連得到嗎**

```bash
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8081/
curl -s -o /dev/null -w '%{http_code}\n' http://<WSL的IP>:8081/
```

**3. Windows 主機連得到 WSL 嗎**（PowerShell）

```powershell
Test-NetConnection -ComputerName <WSL的IP> -Port 8081
```

`TcpTestSucceeded : True` 代表 Windows 到 WSL 這段已通，防火牆兩道規則都生效了。

**4. 其他裝置仍連不到，但第 3 步是 True**

問題不在這台電腦，而在路由器的**用戶端隔離**（AP isolation／client isolation，禁止無線裝置互相連線的功能）。要進路由器管理介面關掉。

---

## 附錄：NAT 模式（未使用鏡像網路時）

若 `.wslconfig` 中沒有 `networkingMode=Mirrored`，WSL 使用 `NAT`（網路位址轉換）模式，此時要用 `portproxy` 把 Windows 的 port 轉發進 WSL。`portproxy` 由 Windows 內建的 `IP Helper` 服務（服務名 `iphlpsvc`）實作，下完指令即時生效，同樣不需重啟。

```powershell
# 設定
netsh interface portproxy add v4tov4 listenport=8081 listenaddress=0.0.0.0 `
  connectport=8081 connectaddress=<WSL的IP>
New-NetFirewallRule -DisplayName "WSL 8081" -Direction Inbound `
  -Protocol TCP -LocalPort 8081 -Action Allow

# 查詢
netsh interface portproxy show v4tov4

# 清除單一規則（只需 listenport 與 listenaddress）
netsh interface portproxy delete v4tov4 listenport=8081 listenaddress=0.0.0.0

# 清除全部
netsh interface portproxy reset
```

注意：NAT 模式下 WSL 的 IP **每次重開都會變**，`connectaddress` 會失效，需刪掉重設。這也是鏡像模式較省事的原因。
