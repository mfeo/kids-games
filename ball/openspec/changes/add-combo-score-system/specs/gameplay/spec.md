## ADDED Requirements
### Requirement: Combo Scoring System
玩家在關卡中連續完成成功操作時，系統必須計算並套用 Combo 倍率，並提供即時視覺與音效回饋。

#### Scenario: 連擊成功時提升倍率
- **GIVEN** 玩家目前 Combo 倍率為 `x1`
- **WHEN** 球成功收集星星或觸碰指定可得分的互動區，且在 5 秒內未碰觸障礙物
- **THEN** Combo 倍率提升一級（最高至 `x4`），並播放上升音效與 Canvas 動畫
- **AND** 畫面上的 Combo Meter 進度條需更新以顯示新的倍率

#### Scenario: 失誤時重置連擊
- **GIVEN** 玩家 Combo 倍率大於 `x1`
- **WHEN** 球碰觸障礙物、掉出場景或超過 5 秒沒有新增得分事件
- **THEN** Combo 倍率重置為 `x1`，並播放重置音效
- **AND** UI 將進度條清空並顯示提示文字「重新來過！」

#### Scenario: 儲存最佳連擊紀錄
- **GIVEN** 玩家在本回合達成最高 6 連擊
- **WHEN** 關卡結束
- **THEN** 系統需將最佳連擊數與對應倍率儲存到 LocalStorage
- **AND** 重新載入遊戲時，UI 會顯示上一輪最佳紀錄供玩家參考
