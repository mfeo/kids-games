## ADDED Requirements

### Requirement: Animation Loop
The system SHALL drive animation using requestAnimationFrame, syncing with browser refresh rate for optimal performance.

#### Scenario: Frame synchronization
- **WHEN** animation starts
- **THEN** requestAnimationFrame callback is registered
- **AND** callback executes at browser's refresh rate (typically 60 FPS)
- **AND** elapsed time (deltaTime) is calculated between frames

#### Scenario: Delta time calculation
- **WHEN** each frame renders
- **THEN** time elapsed since last frame is computed
- **AND** speed adjustments use deltaTime for frame-rate independent movement
- **AND** animations appear consistent regardless of device refresh rate

### Requirement: Update and Draw Cycle
The system SHALL separate update logic from rendering logic, executing them in proper sequence each frame.

#### Scenario: Update phase
- **WHEN** animation frame begins
- **THEN** MatrixRain.update(deltaTime) is called first
- **AND** all characters update their positions
- **AND** all columns generate new characters
- **AND** lifecycle counters increment

#### Scenario: Draw phase
- **WHEN** update phase completes
- **THEN** MatrixRain.draw() is called
- **AND** Canvas is cleared with fade effect
- **AND** all active characters are rendered
- **AND** visual state reflects current model state

### Requirement: Frame Rate Control
The system SHALL maintain stable 60 FPS animation with visible performance indicators.

#### Scenario: Performance monitoring
- **WHEN** animation runs
- **THEN** current FPS is calculated and available
- **AND** optional FPS counter can be displayed in UI
- **AND** frame time stays below 16.67ms (60 FPS target)

#### Scenario: Adaptive performance
- **WHEN** frame rate drops below 60 FPS
- **THEN** optional: character count is reduced
- **AND** animation continues smoothly at lower density
- **AND** visual quality degrades gracefully

### Requirement: Animation State Management
The system SHALL track animation state (running, paused, stopped) and respond to state changes.

#### Scenario: Running state
- **WHEN** animation is running
- **THEN** requestAnimationFrame loop continues
- **AND** all update and draw operations execute
- **AND** elapsed time advances normally

#### Scenario: Paused state
- **WHEN** animation is paused
- **THEN** requestAnimationFrame loop continues for rendering
- **AND** update logic is skipped (positions unchanged)
- **AND** current frame remains visible on screen
- **AND** animation can resume from paused state

#### Scenario: Reset functionality
- **WHEN** animation is reset
- **THEN** all characters are cleared
- **AND** all columns are re-initialized
- **AND** animation restarts from beginning
- **AND** configuration settings are preserved

### Requirement: Lifecycle Management
The system SHALL properly manage object lifecycles to prevent memory leaks and maintain stable performance.

#### Scenario: Character lifecycle
- **WHEN** character moves beyond Canvas boundary
- **THEN** character object is removed from memory
- **AND** column stops tracking the character
- **AND** references are cleared to enable garbage collection

#### Scenario: Long-running stability
- **WHEN** animation runs for extended periods (hours)
- **THEN** memory usage remains stable
- **AND** no memory leaks occur
- **AND** animation continues smooth without degradation
