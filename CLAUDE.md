# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

This is a browser-based HTML5 game with no build system or package manager. To run the game:

```bash
# Open the game directly in browser
open index.html

# Or serve locally (optional)
python3 -m http.server 8000
# Then open http://localhost:8000
```

No compilation, bundling, or dependency installation required - it's a static HTML5 game.

## Architecture Overview

### File Structure
- `index.html` - Entry point with canvas element
- `game.js` - Main game implementation (~1900 lines)
- `styles.css` - Game styling and responsive design
- `docs/PRODUCT_REQUIREMENTS.md` - Detailed game specifications
- `docs/tasks.md` - Development task breakdown and progress tracking

### Core Game Architecture

The game is built with vanilla JavaScript using HTML5 Canvas and follows an object-oriented design:

**Main Classes (in game.js):**
- `TypingAsteroids` - Main game controller and state manager
- `Ship` - Player ship (auto-rotating, centered, fires automatically)
- `Asteroid` - Enemies with text that move toward center
- `Projectile` - Laser shots fired from ship to asteroids
- `Particle` - Visual effects for asteroid destruction

**Game Flow:**
1. Ship stays centered, auto-rotates to target typed asteroids
2. Player types letters/words displayed on asteroids
3. Ship automatically fires when typing matches an asteroid
4. Asteroids spawn from screen edges and move toward center
5. Progressive difficulty increases text complexity and spawn rates

**Key Game Systems:**
- **Input System**: Captures keyboard input, maintains typing buffer
- **Targeting System**: Matches typed input to asteroids, highlights targets
- **Collision System**: Detects projectile-asteroid and asteroid-center collisions
- **Spawning System**: Manages asteroid creation from screen edges
- **Scoring/Lives**: Tracks player progress and health

### Technical Implementation Notes

**Canvas Rendering:** Uses requestAnimationFrame for 60 FPS with proper delta time calculations for consistent movement speeds.

**Responsive Design:** Canvas automatically scales to fit viewport while maintaining aspect ratio and game proportions.

**Asteroid Spawning:** Asteroids spawn from random positions along screen edges with calculated trajectories toward the center.

**Auto-Targeting:** Ship rotation automatically follows the asteroid that best matches current typed input, with smooth rotation animation.

**Text Complexity:** Game progresses from single letters to words, following educational progression defined in PRD.

### Development Workflow

Progress is tracked in `tasks.md` with 42 discrete tasks. Most core gameplay is implemented (tasks 1-23 completed). Remaining tasks focus on UI elements, game states, and polish.

The game follows the detailed specifications in `PRODUCT_REQUIREMENTS.md` for educational typing game mechanics targeting children ages 6-12.

## Testing the Game

Since this is a browser game with no automated tests, testing involves:
1. Open `index.html` in browser
2. Verify smooth 60 FPS rendering
3. Test typing mechanics with various inputs
4. Check asteroid spawning and movement
5. Verify ship auto-rotation and firing
6. Test collision detection and destruction effects

Key test scenarios include typing single letters, partial matches, complete words, and handling multiple simultaneous asteroids.
