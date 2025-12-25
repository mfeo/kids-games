## ADDED Requirements

### Requirement: Web Audio API Initialization
The system SHALL initialize and manage Web Audio API context for audio playback.

#### Scenario: Audio context creation
- **WHEN** AudioSystem is instantiated
- **THEN** Web Audio API AudioContext is created
- **AND** audio context is resumed on first user interaction (required by browser policy)
- **AND** audio context state is tracked (running, suspended, etc.)

#### Scenario: Audio context state handling
- **WHEN** audio context is suspended
- **THEN** system attempts to resume on next user interaction
- **AND** audio playback is queued until context is running
- **AND** system gracefully handles browsers that don't support Web Audio API

### Requirement: Background Music
The system SHALL support continuous looping background music.

#### Scenario: Background music initialization
- **WHEN** application loads
- **THEN** background music file (MP3 or OGG) is asynchronously loaded
- **AND** audio context is obtained
- **AND** music file is decoded into audio buffer

#### Scenario: Background music playback
- **WHEN** user initiates audio (e.g., clicks on page)
- **THEN** background music begins playing
- **AND** music loops continuously without gaps
- **AND** volume is appropriate (not too loud, ~50% default)

#### Scenario: Background music control
- **WHEN** mute toggle is activated
- **THEN** background music fades out and stops
- **AND** when unmuted, music resumes from where it left off (or restarts)
- **AND** volume transitions smoothly

#### Scenario: Long playback stability
- **WHEN** application runs for extended periods
- **THEN** background music continues without interruption
- **AND** no audio buffer leaks or distortion occurs
- **AND** looping is seamless and timing-accurate

### Requirement: Interactive Sound Effects
The system SHALL play sound effects in response to user interactions.

#### Scenario: Click sound effect
- **WHEN** user clicks on Canvas
- **THEN** short click/beep sound effect plays
- **AND** sound is brief (under 200ms)
- **AND** sound plays at full volume unless muted

#### Scenario: Pause/Resume sound effect
- **WHEN** user presses Space to pause or resume
- **THEN** distinct sound effect plays to confirm action
- **AND** pause sound differs from resume sound (or single confirmation sound)
- **AND** sound is immediate and responsive

#### Scenario: Theme change sound effect
- **WHEN** user changes theme (T key or UI selection)
- **THEN** transition sound effect plays
- **AND** sound indicates new theme has been applied
- **AND** sound is subtle and non-intrusive

#### Scenario: Reset sound effect
- **WHEN** user presses R to reset animation
- **THEN** reset sound effect plays
- **AND** sound confirms that reset occurred
- **AND** sound volume is consistent with other effects

### Requirement: Audio Resource Management
The system SHALL efficiently load and manage audio resources to prevent memory leaks.

#### Scenario: Audio file loading
- **WHEN** audio files are needed
- **THEN** files are asynchronously loaded from `public/audio/` directory
- **AND** loading progress can be tracked (optional)
- **AND** errors during loading are handled gracefully

#### Scenario: Audio buffer caching
- **WHEN** audio is decoded
- **THEN** decoded audio buffers are cached in memory
- **AND** same audio can be played multiple times without reloading
- **AND** unused buffers are freed when no longer needed

#### Scenario: Memory efficiency
- **WHEN** application runs for long periods
- **THEN** audio system memory usage remains stable
- **AND** no memory leaks occur from audio playback
- **AND** system handles rapid repeated sound plays efficiently

### Requirement: Volume Control
The system SHALL provide user-adjustable volume control.

#### Scenario: Master volume adjustment
- **WHEN** volume slider is used
- **THEN** volume level changes from 0% (silent) to 100% (full volume)
- **AND** volume change applies to both background music and sound effects
- **AND** volume adjustment is smooth and immediate

#### Scenario: Volume persistence
- **WHEN** user adjusts volume
- **THEN** volume setting is saved to localStorage
- **AND** saved volume is applied when application reloads
- **AND** user preference is preserved across sessions

#### Scenario: Mute toggle
- **WHEN** mute button is clicked or M key is pressed
- **THEN** all audio stops immediately
- **AND** UI indicates muted state (visual feedback)
- **AND** clicking mute again restores previous volume level

### Requirement: Audio File Support
The system SHALL support multiple audio formats for maximum browser compatibility.

#### Scenario: Format availability
- **WHEN** audio files are needed
- **THEN** system supports MP3 format (widely compatible)
- **AND** OGG format is provided as fallback
- **AND** browser loads whichever format it supports best

#### Scenario: Audio file organization
- **WHEN** application is built
- **THEN** audio files are located in `public/audio/` directory
- **AND** files are named consistently: `background-music.mp3`, `click.mp3`, `pause.mp3`, etc.
- **AND** all audio files are included in distribution

### Requirement: Graceful Degradation
The system SHALL handle scenarios where audio is unavailable or unsupported.

#### Scenario: No Web Audio API support
- **WHEN** browser doesn't support Web Audio API
- **THEN** application continues to work without audio
- **AND** animation displays normally
- **AND** audio controls are hidden or disabled gracefully

#### Scenario: Audio loading failure
- **WHEN** audio file fails to load
- **THEN** application continues without that audio
- **AND** error is logged to console (for debugging)
- **AND** user is not blocked or confused by audio issues

#### Scenario: Audio context errors
- **WHEN** audio context encounters an error
- **THEN** system attempts recovery
- **AND** audio is disabled gracefully
- **AND** animation continues unaffected
