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
        // Prevent default behavior for game keys
        const gameKeys = ['Space', 'Escape', 'KeyA', 'KeyB', 'KeyC', 'KeyD', 'KeyE', 'KeyF', 'KeyG', 'KeyH', 'KeyI', 'KeyJ', 'KeyK', 'KeyL', 'KeyM', 'KeyN', 'KeyO', 'KeyP', 'KeyQ', 'KeyR', 'KeyS', 'KeyT', 'KeyU', 'KeyV', 'KeyW', 'KeyX', 'KeyY', 'KeyZ'];

        if (gameKeys.includes(event.code)) {
            event.preventDefault();
        }

        console.log('Key pressed:', event.key);
    }

    /**
     * Start the game
     */
    start() {
        if (!this.gameRunning) {
            this.gameRunning = true;
            this.lastTime = performance.now();
            this.gameLoop();
            console.log('Game started');
        }
    }

    /**
     * Pause the game
     */
    pause() {
        this.gameRunning = false;
        console.log('Game paused');
    }

    /**
     * Stop the game
     */
    stop() {
        this.gameRunning = false;
        console.log('Game stopped');
    }

    /**
     * Main game loop
     */
    gameLoop(currentTime = performance.now()) {
        if (!this.gameRunning) return;

        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;

        this.update(deltaTime);
        this.render();

        requestAnimationFrame((time) => this.gameLoop(time));
    }

    /**
     * Update game logic
     */
    update(deltaTime) {
        // Game logic will be implemented in future tasks
    }

    /**
     * Render the game
     */
    render() {
        // Clear canvas
        this.ctx.fillStyle = '#000011';
        this.ctx.fillRect(0, 0, this.displayWidth, this.displayHeight);

        // Draw stars background
        this.drawStars();

        // Render placeholder text
        this.ctx.fillStyle = '#fff';
        this.ctx.font = '24px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(
            'Typing Asteroids - Ready to Play!',
            this.displayWidth / 2,
            this.displayHeight / 2
        );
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