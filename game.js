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
        this.ctx = this.canvas.getContext('2d');

        this.setupCanvas();
        this.setupEventListeners();

        console.log('Typing Asteroids initialized successfully');
    }

    /**
     * Set up canvas dimensions and properties
     */
    setupCanvas() {
        const dpr = window.devicePixelRatio || 1;
        this.displayWidth = Math.min(window.innerWidth - 40, 1024);
        this.displayHeight = Math.min(window.innerHeight - 40, 768);

        this.canvas.width = this.displayWidth * dpr;
        this.canvas.height = this.displayHeight * dpr;
        this.canvas.style.width = this.displayWidth + 'px';
        this.canvas.style.height = this.displayHeight + 'px';

        this.ctx.scale(dpr, dpr);
        this.ctx.imageSmoothingEnabled = true;

        console.log(`Canvas initialized: ${this.displayWidth}x${this.displayHeight}`);
    }

    /**
     * Set up event listeners
     */
    setupEventListeners() {
        window.addEventListener('resize', () => this.handleResize());
        window.addEventListener('keydown', (e) => this.handleKeyDown(e));

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.pause();
            }
        });
    }

    /**
     * Handle window resize
     */
    handleResize() {
        this.setupCanvas();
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