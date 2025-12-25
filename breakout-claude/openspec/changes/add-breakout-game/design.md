# Design Document: Core Breakout Game System

## Context

This document outlines the technical architecture for implementing a complete Breakout game system from scratch. The implementation must support responsive rendering at 60 FPS, handle complex collision detection, and maintain clear separation of concerns between physics, rendering, and game logic.

## Goals

- Implement a fully functional Breakout game with classic mechanics
- Establish clean architectural patterns for future game extensions
- Achieve 60 FPS performance on modern browsers
- Support responsive design across different screen sizes
- Provide testable, modular code with >80% test coverage for core logic
- Create a foundation for future features (levels, power-ups, sound, etc.)

## Non-Goals

- Multiplayer support
- Network play or leaderboards
- Advanced graphics or particle effects
- Mobile touch controls (keyboard only for MVP)
- Audio or sound effects (v1.0)

## Decisions

### Decision 1: Rendering Technology
**Choice**: Canvas 2D API (no framework)

**Rationale**:
- Simpler to understand and debug for game loop mechanics
- Lower overhead than frameworks for a 2D game
- Can migrate to Phaser/Babylon.js later if needed

**Alternatives Considered**:
- Phaser: Heavier, more features than needed now
- Babylon.js: Overkill for 2D; better for 3D
- WebGL: Too complex for initial implementation

### Decision 2: Physics Model
**Choice**: Simplified physics with fixed velocity, no gravity (optional gravity in future)

**Rationale**:
- Matches classic Breakout behavior (arcade-style)
- Simpler collision response logic
- Better control over game feel and difficulty
- Can add gravity/advanced physics in future versions

**Alternatives Considered**:
- Full physics engine (Matter.js): Overhead; harder to debug
- Complex vector math: Premature complexity
- Frame-rate dependent: Harder to test, platform-dependent

### Decision 3: Collision Detection Strategy
**Choice**: Axis-Aligned Bounding Box (AABB) with specialized circle collision

**Rationale**:
- AABB for brick-ball collision (simple, efficient)
- Circle collision for paddle-ball (better feel)
- Sufficient for 2D grid-based breakout
- Easier to understand and optimize than SAT or spatial hashing

**Alternatives Considered**:
- Separating Axis Theorem (SAT): Overkill for rectangular/circular objects
- Spatial hashing: Premature optimization (low object count)
- Per-pixel collision: Too complex and slow

### Decision 4: Architecture Pattern
**Choice**: Component-based GameObject system with separate Game state manager

**Rationale**:
- Clean separation: Game logic ≠ Rendering ≠ Physics
- Extensible: Easy to add new object types
- Testable: Components can be tested in isolation
- Matches modern game engine patterns

**Alternatives Considered**:
- Monolithic single class: Hard to test and extend
- ECS (Entity Component System): Overkill for simple game
- MVC pattern: Less suited to game architecture

### Decision 5: Input Handling
**Choice**: Mouse position tracking + keyboard events

**Rationale**:
- Familiar to most players
- Easy to test and mock
- Can add keyboard-only control later

**Alternatives Considered**:
- Touch events only: Excludes desktop users
- Gamepad API: Not needed for MVP

### Decision 6: Build Tool
**Choice**: Bun (with npm fallback)

**Rationale**:
- Fast installation and execution
- Built-in TypeScript support
- Aligns with project conventions
- npm as fallback if Bun unavailable

## Architecture

### Class Hierarchy

```
GameObject (abstract base)
├── Ball
├── Paddle
├── Brick
└── BrickGrid

Physics
├── Vector2D
├── CollisionDetector
└── PhysicsEngine

Game (main controller)
├── GameState (enum: READY, PLAYING, PAUSED, GAME_OVER)
├── InputHandler
├── Renderer
└── ScoreManager
```

### Render Pipeline

```
Game Loop (requestAnimationFrame)
    ↓
Input Processing (update mouse/keyboard state)
    ↓
Physics Update (move objects, detect collisions)
    ↓
Game Logic Update (handle collisions, scoring, state)
    ↓
Render (draw all objects and UI)
    ↓
Next Frame
```

### Data Flow

```
User Input
    ↓
InputHandler → Paddle position/control
    ↓
Physics Engine
    ↓
Collision Detection
    ↓
Game Logic (scoring, state, brick destruction)
    ↓
Renderer (Canvas drawing)
```

## Technical Decisions

### Frame Rate and Timing

- Target: 60 FPS
- Use `requestAnimationFrame` for browser sync
- Calculate `deltaTime` to decouple physics from frame rate
- Optional: Cap frame rate at 60 FPS to ensure consistency

### Collision Response

- Ball bounces when hitting:
  - Canvas edges: velocity component reverses
  - Paddle: vertical velocity reverses (+ horizontal adjustment based on hit position)
  - Bricks: velocity component reverses based on collision side

### Paddle-Ball Interaction

- If ball hits paddle left third: add negative velocity to ball x
- If ball hits paddle right third: add positive velocity to ball x
- If ball hits paddle middle: minimal horizontal change
- This simulates "English" spin, improving game feel

### State Machine

```
READY --[user input]--> PLAYING
                          ↓ (P key)
                        PAUSED --[P key]--> PLAYING
                          ↓
                        (conditions met)
                          ↓
                        GAME_OVER

On ball loss:
  if (lives > 0) reset ball else goto GAME_OVER
```

## Risks and Mitigations

### Risk 1: Performance Issues at 60 FPS
- **Impact**: Game feels jittery, poor user experience
- **Mitigation**:
  - Optimize collision detection (early exit checks)
  - Use object pooling for bullets/effects (future)
  - Profile with browser DevTools

### Risk 2: Collision Detection Misses at High Speeds
- **Impact**: Ball can pass through bricks/paddle
- **Mitigation**:
  - Use continuous collision detection for fast-moving objects
  - Limit ball speed or add time stepping if needed
  - Test edge cases thoroughly

### Risk 3: Platform-Specific Bugs (Chrome vs Firefox vs Safari)
- **Impact**: Game behaves differently per browser
- **Mitigation**:
  - Test on all major browsers early
  - Use standardized Canvas APIs
  - Avoid browser-specific optimizations in MVP

### Risk 4: Code Complexity Grows Uncontrollably
- **Impact**: Difficult to maintain and test
- **Mitigation**:
  - Keep components single-responsibility
  - Enforce module boundaries
  - Require tests for all new features

## Migration Plan

When adding future features:

1. **Multiple Levels**: Extract brick layout to data files; create LevelManager
2. **Power-ups**: Create PowerUp class; extend collision system
3. **Sound**: Create AudioManager; inject into Game
4. **Phaser Migration**: Wrap Game class interface; gradually migrate components

## Open Questions

- Should we support keyboard-only play (no mouse)?
  - **Status**: Not in MVP, can add with InputHandler refactor
- What's the target ball speed?
  - **Status**: Tune based on play testing; start with 5 pixels/frame
- Do we need adaptive difficulty?
  - **Status**: Out of scope for v1.0

## Implementation Notes

### Code Organization

```
src/
├── types/           # TypeScript type definitions
│   ├── game-state.ts
│   ├── game-object.ts
│   └── vector.ts
├── physics/         # Physics and collision logic
│   ├── vector2d.ts
│   ├── collision-detector.ts
│   └── physics-engine.ts
├── game/            # Game logic
│   ├── game.ts      # Main game controller
│   ├── brick-grid.ts
│   └── score-manager.ts
├── game-objects/    # GameObject implementations
│   ├── ball.ts
│   ├── paddle.ts
│   └── brick.ts
├── input/           # Input handling
│   └── input-handler.ts
├── renderer/        # Rendering
│   └── renderer.ts
├── utils/           # Utilities
│   └── constants.ts
└── index.ts         # Entry point
```

### Testing Strategy

- **Unit Tests**: Physics, collision detection, Vector2D
- **Integration Tests**: Game state transitions, scoring
- **Manual Tests**: Game loop smoothness, responsiveness

### Performance Targets

- 60 FPS on modern hardware
- <5ms per frame for physics/collision
- Memory: <50MB baseline

## Future Extensions (Post-MVP)

1. **Multiple Levels**: Different brick layouts, increasing difficulty
2. **Power-ups**: Speed boost, multi-ball, wider paddle
3. **Sound Effects**: Ball hit, brick destroy, game over
4. **Animations**: Brick break animation, score pop-ups
5. **High Scores**: LocalStorage persistence
6. **Mobile Touch**: Touch controls for mobile devices
7. **Advanced Graphics**: Particle effects, better sprites
