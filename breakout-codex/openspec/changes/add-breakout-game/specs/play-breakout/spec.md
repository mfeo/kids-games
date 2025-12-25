## ADDED Requirements

### Requirement: Breakout Session Lifecycle
Players MUST be able to start, pause/resume, and restart a Breakout session with Traditional Chinese UI labels.

#### Scenario: Start new session
- **WHEN** the player clicks 「開始遊戲」
- **THEN** the game initializes level 1 with the default brick layout, score 0, and 3 lives
- **AND** the paddle and ball are rendered centered at the bottom of the canvas

#### Scenario: Pause and resume session
- **WHEN** the player presses the pause control during gameplay
- **THEN** ball movement and collision resolution stop
- **AND** a pause overlay appears with options 「繼續」 and 「再玩一次」
- **WHEN** the player selects 「繼續」
- **THEN** gameplay resumes from the exact state captured at pause time

### Requirement: Brick Collision and Progression
The ball MUST bounce predictably off surfaces, remove hit bricks, and advance levels when all bricks are cleared.

#### Scenario: Ball hits brick
- **WHEN** the ball intersects a brick during an active session
- **THEN** the brick is removed, the score increases based on brick type, and the ball reflects using the collision normal
- **AND** a short visual flash plays for the destroyed brick

#### Scenario: Advance to next level
- **WHEN** the last brick in the current level is removed
- **THEN** a 「下一關」 banner displays for no more than 3 seconds
- **AND** the next level layout loads with increased difficulty (e.g., faster ball speed or new brick types)

### Requirement: Loss and Retry Flow
Players MUST understand when they lose a life or the entire game and receive a quick path to retry.

#### Scenario: Lose a life
- **WHEN** the ball crosses the bottom boundary without contacting the paddle
- **THEN** the player loses one life and the remaining lives counter updates immediately
- **AND** the ball resets above the paddle with a 2-second countdown before relaunch

#### Scenario: Game over and retry
- **WHEN** the player loses the final life
- **THEN** a 「遊戲結束」 screen appears showing final score and best score for the session
- **AND** the UI offers 「再玩一次」 that restarts the game from level 1 with score reset to 0
