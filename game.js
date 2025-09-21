/**
 * Typing Asteroids Game
 * Educational typing game for children
 */

class TypingAsteroids {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.gameRunning = false;
        this.lastTime = 0;
        this.animationId = null;

        // FPS tracking
        this.fps = 0;
        this.frameCount = 0;
        this.lastFpsUpdate = 0;
        this.showFPS = true; // Can be toggled for debugging
        this.actualFrameTime = 0; // Track actual frame time

        // Target FPS (60 FPS = ~16.67ms per frame)
        this.targetFPS = 60;
        this.targetFrameTime = 1000 / this.targetFPS;

        this.init();
    }

    /**
     * Initialize the game
     */
    init() {
        this.canvas = document.getElementById('game-canvas');

        // Check for canvas support
        if (!this.canvas || !this.canvas.getContext) {
            this.showError('Canvas not supported by this browser.');
            return;
        }

        this.ctx = this.canvas.getContext('2d');

        // Check for 2D context support
        if (!this.ctx) {
            this.showError('2D Canvas context not supported by this browser.');
            return;
        }

        this.setupCanvas();
        this.setupEventListeners();

        console.log('Typing Asteroids initialized successfully');
    }

    /**
     * Show error message for unsupported browsers
     */
    showError(message) {
        const container = document.getElementById('game-container');
        container.innerHTML = `
            <div style="text-align: center; color: #fff; font-family: Arial, sans-serif;">
                <h2>Browser Not Supported</h2>
                <p>${message}</p>
                <p>Please use a modern browser like Chrome, Firefox, Safari, or Edge.</p>
            </div>
        `;
        console.error(message);
    }

    /**
     * Set up canvas dimensions and properties
     */
    setupCanvas() {
        const dpr = window.devicePixelRatio || 1;

        // Calculate optimal canvas dimensions
        const containerPadding = 40;
        const maxWidth = 1024;
        const maxHeight = 768;
        const minWidth = 800;
        const minHeight = 600;

        // Get available space
        const availableWidth = window.innerWidth - containerPadding;
        const availableHeight = window.innerHeight - containerPadding;

        // Calculate canvas dimensions maintaining aspect ratio
        const targetRatio = maxWidth / maxHeight;
        let canvasWidth = Math.min(availableWidth, maxWidth);
        let canvasHeight = Math.min(availableHeight, maxHeight);

        // Maintain aspect ratio
        if (canvasWidth / canvasHeight > targetRatio) {
            canvasWidth = canvasHeight * targetRatio;
        } else {
            canvasHeight = canvasWidth / targetRatio;
        }

        // Ensure minimum dimensions
        canvasWidth = Math.max(canvasWidth, minWidth);
        canvasHeight = Math.max(canvasHeight, minHeight);

        // Apply device pixel ratio for crisp rendering
        this.displayWidth = Math.round(canvasWidth);
        this.displayHeight = Math.round(canvasHeight);

        this.canvas.width = this.displayWidth * dpr;
        this.canvas.height = this.displayHeight * dpr;
        this.canvas.style.width = this.displayWidth + 'px';
        this.canvas.style.height = this.displayHeight + 'px';

        // Configure rendering context
        this.ctx.scale(dpr, dpr);
        this.ctx.imageSmoothingEnabled = true;
        this.ctx.textBaseline = 'middle';

        console.log(`Canvas initialized: ${this.displayWidth}x${this.displayHeight} (DPR: ${dpr})`);
    }

    /**
     * Set up event listeners
     */
    setupEventListeners() {
        // Throttled resize handler for better performance
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => this.handleResize(), 100);
        });

        window.addEventListener('keydown', (e) => this.handleKeyDown(e));

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.pause();
            }
        });

        // Handle orientation change on mobile devices
        window.addEventListener('orientationchange', () => {
            setTimeout(() => this.handleResize(), 100);
        });
    }

    /**
     * Handle window resize
     */
    handleResize() {
        this.setupCanvas();
        console.log('Canvas resized');
    }

    /**
     * Handle keyboard input
     */
    handleKeyDown(event) {
        // Only prevent default for non-typing control keys
        const controlKeys = ['Escape', 'F5', 'F12'];

        if (controlKeys.includes(event.code)) {
            event.preventDefault();
        }

        // Game loop control keys for testing (using non-typing keys)
        switch (event.code) {
            case 'Escape':
                // ESC for pause/resume (won't conflict with typing)
                if (this.gameRunning) {
                    this.pause();
                } else {
                    this.resume();
                }
                break;
            case 'F12':
                // F12 to toggle FPS (developer key)
                this.toggleFPS();
                break;
            case 'F5':
                // F5 to restart (standard web refresh key)
                this.stop();
                setTimeout(() => this.start(), 100);
                break;
            default:
                // Only log alphanumeric keys for typing gameplay
                if (event.key.match(/^[a-zA-Z0-9 ]$/)) {
                    console.log('Typing key pressed:', event.key);
                } else {
                    console.log('Non-typing key pressed:', event.key);
                }
        }
    }

    /**
     * Start the game
     */
    start() {
        if (!this.gameRunning) {
            this.gameRunning = true;
            this.lastTime = performance.now();
            this.lastFpsUpdate = this.lastTime;
            this.frameCount = 0;
            this.gameLoop();
            console.log('Game started');
        }
    }

    /**
     * Pause the game
     */
    pause() {
        if (this.gameRunning) {
            this.gameRunning = false;
            // Don't cancel animation frame - keep rendering to show pause state
            console.log('Game paused');
        }
    }

    /**
     * Resume the game
     */
    resume() {
        if (!this.gameRunning) {
            this.gameRunning = true;
            this.lastTime = performance.now();
            // Don't start new loop - it's already running
            console.log('Game resumed');
        }
    }

    /**
     * Stop the game completely
     */
    stop() {
        this.gameRunning = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        this.fps = 0;
        this.frameCount = 0;
        console.log('Game stopped');
    }

    /**
     * Toggle FPS display for debugging
     */
    toggleFPS() {
        this.showFPS = !this.showFPS;
        console.log(`FPS display: ${this.showFPS ? 'ON' : 'OFF'}`);
    }

    /**
     * Main game loop
     */
    gameLoop(currentTime = performance.now()) {
        // Calculate delta time in milliseconds
        const deltaTime = currentTime - this.lastTime;
        this.actualFrameTime = deltaTime; // Store actual frame time
        this.lastTime = currentTime;

        // Always update FPS counter and render, even when paused
        this.updateFPS(currentTime);

        // Only update game logic when running
        if (this.gameRunning) {
            this.update(deltaTime);
        }

        // Always clear and render (so we can see pause state)
        this.clear();
        this.render();

        // Schedule next frame
        this.animationId = requestAnimationFrame((time) => this.gameLoop(time));
    }

    /**
     * Update FPS counter
     */
    updateFPS(currentTime) {
        this.frameCount++;

        // Update FPS every second
        if (currentTime - this.lastFpsUpdate >= 1000) {
            this.fps = Math.round((this.frameCount * 1000) / (currentTime - this.lastFpsUpdate));
            this.frameCount = 0;
            this.lastFpsUpdate = currentTime;
        }
    }

    /**
     * Update game logic
     */
    update(deltaTime) {
        // Game logic will be implemented in future tasks
        // deltaTime can be used for frame-rate independent animations
    }

    /**
     * Clear the canvas
     */
    clear() {
        this.ctx.fillStyle = '#000011';
        this.ctx.fillRect(0, 0, this.displayWidth, this.displayHeight);
    }

    /**
     * Render the game
     */
    render() {
        // Draw stars background
        this.drawStars();

        // Render placeholder text
        this.ctx.fillStyle = '#fff';
        this.ctx.font = '24px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(
            'Typing Asteroids - Ready to Play!',
            this.displayWidth / 2,
            this.displayHeight / 2 - 40
        );

        // Render control instructions
        this.ctx.font = '14px Arial';
        this.ctx.fillStyle = '#aaa';
        this.ctx.fillText(
            'Dev Controls: ESC=Pause/Resume | F12=Toggle FPS | F5=Restart',
            this.displayWidth / 2,
            this.displayHeight / 2 + 20
        );

        // Show game state
        this.ctx.font = '16px Arial';
        this.ctx.fillStyle = this.gameRunning ? '#00ff00' : '#ff0000';
        const stateText = this.gameRunning ? 'RUNNING' : 'PAUSED';
        this.ctx.fillText(
            `Game State: ${stateText}`,
            this.displayWidth / 2,
            this.displayHeight / 2 + 50
        );

        // Draw FPS counter if enabled
        if (this.showFPS) {
            this.drawFPS();
        }
    }

    /**
     * Draw FPS counter for debugging
     */
    drawFPS() {
        this.ctx.save();
        this.ctx.fillStyle = '#00ff00';
        this.ctx.font = '16px monospace';
        this.ctx.textAlign = 'left';
        this.ctx.fillText(`FPS: ${this.fps}`, 10, 25);

        // Show actual frame time
        this.ctx.fillText(`Frame: ${this.actualFrameTime.toFixed(1)}ms`, 10, 45);

        // Show target FPS
        this.ctx.fillStyle = '#ffff00';
        this.ctx.fillText(`Target: ${this.targetFPS} FPS`, 10, 65);

        // Debug info
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fillText(`Frame Count: ${this.frameCount}`, 10, 85);
        this.ctx.fillText(`Game Running: ${this.gameRunning}`, 10, 105);

        this.ctx.restore();
    }

    /**
     * Draw starfield background
     */
    drawStars() {
        this.ctx.fillStyle = '#fff';

        // Simple starfield - use fixed seed for consistent star positions
        for (let i = 0; i < 100; i++) {
            const x = (i * 137.5) % this.displayWidth;
            const y = (i * 113.7) % this.displayHeight;
            const size = ((i * 47) % 3) / 2 + 0.5; // Size between 0.5 and 2

            this.ctx.beginPath();
            this.ctx.arc(x, y, size, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const game = new TypingAsteroids();

    // Auto-start for testing (will be removed when start screen is implemented)
    game.start();

    // Make game globally accessible for debugging
    window.game = game;
});