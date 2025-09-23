/**
 * Typing Asteroids Game
 * Educational typing game for children
 */

/**
 * Projectile class - represents laser shots fired from the ship
 */
class Projectile {
    constructor(x, y, targetX, targetY, speed = 600) {
        this.x = x;
        this.y = y;
        this.speed = speed; // pixels per second
        this.size = 3; // radius
        this.color = '#00ffff'; // Cyan laser color
        this.trailColor = '#0088ff';

        // Calculate direction toward target
        const dx = targetX - x;
        const dy = targetY - y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // Normalize direction vector
        this.vx = (dx / distance) * this.speed;
        this.vy = (dy / distance) * this.speed;

        // Store target for reference
        this.targetX = targetX;
        this.targetY = targetY;

        // Track lifetime
        this.lifetime = 0;
        this.maxLifetime = 3000; // 3 seconds max

        console.log(`🚀 Projectile created at (${x.toFixed(0)}, ${y.toFixed(0)}) targeting (${targetX.toFixed(0)}, ${targetY.toFixed(0)})`);
    }

    /**
     * Update projectile position
     */
    update(deltaTime) {
        const deltaSeconds = deltaTime / 1000;

        // Move projectile
        this.x += this.vx * deltaSeconds;
        this.y += this.vy * deltaSeconds;

        // Update lifetime
        this.lifetime += deltaTime;

        // Check if projectile should be removed (off-screen or expired)
        return this.lifetime < this.maxLifetime;
    }

    /**
     * Draw projectile
     */
    draw(ctx) {
        ctx.save();

        // Draw projectile trail (elongated in direction of movement)
        const trailLength = 15;
        const angle = Math.atan2(this.vy, this.vx);

        ctx.translate(this.x, this.y);
        ctx.rotate(angle);

        // Draw trail
        const gradient = ctx.createLinearGradient(-trailLength, 0, 0, 0);
        gradient.addColorStop(0, 'transparent');
        gradient.addColorStop(1, this.trailColor);

        ctx.strokeStyle = gradient;
        ctx.lineWidth = this.size * 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-trailLength, 0);
        ctx.lineTo(0, 0);
        ctx.stroke();

        // Draw projectile core
        ctx.beginPath();
        ctx.arc(0, 0, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();

        // Add bright glow effect
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 10;
        ctx.fill();

        ctx.restore();
    }

    /**
     * Get collision bounds for projectile
     */
    getCollisionBounds() {
        return {
            x: this.x - this.size,
            y: this.y - this.size,
            width: this.size * 2,
            height: this.size * 2,
            radius: this.size
        };
    }
}

/**
 * Particle class for destruction effects
 */
class Particle {
    constructor(x, y, color = '#ff6600') {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 3 + 1; // 1-4 pixels
        this.color = color;

        // Random velocity for explosion effect
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 150 + 50; // 50-200 pixels/second
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;

        // Particle properties
        this.life = 1.0; // Full life
        this.decay = Math.random() * 2 + 1; // 1-3 decay rate
        this.gravity = 50; // Gravity effect
    }

    update(deltaTime) {
        const deltaSeconds = deltaTime / 1000;

        // Move particle
        this.x += this.vx * deltaSeconds;
        this.y += this.vy * deltaSeconds;

        // Apply gravity
        this.vy += this.gravity * deltaSeconds;

        // Decay life
        this.life -= this.decay * deltaSeconds;

        // Return false when particle should be removed
        return this.life > 0;
    }

    draw(ctx) {
        if (this.life <= 0) return;

        ctx.save();

        // Set opacity based on life
        ctx.globalAlpha = Math.max(0, this.life);

        // Draw particle
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}

/**
 * Asteroid class for the game asteroids
 */
class Asteroid {
    constructor(x, y, text = 'A') {
        this.x = x;
        this.y = y;
        this.text = text;
        this.size = 40; // Base radius for asteroid
        this.color = '#8B4513'; // Brown asteroid color
        this.outlineColor = '#654321'; // Darker brown outline
        this.textColor = '#FFFFFF'; // White text for contrast
        this.speed = 50; // Pixels per second
        this.targetX = 0; // Target position (center)
        this.targetY = 0;
        this.velocityX = 0;
        this.velocityY = 0;
        this.collisionRadius = this.size * 0.9;

        // Generate random shape points for rocky appearance
        this.shapePoints = this.generateShapePoints();
    }

    /**
     * Generate random points for rocky asteroid shape
     */
    generateShapePoints() {
        const points = [];
        const numPoints = 8 + Math.floor(Math.random() * 4); // 8-12 points

        for (let i = 0; i < numPoints; i++) {
            const angle = (i / numPoints) * Math.PI * 2;
            const radiusVariation = 0.7 + Math.random() * 0.6; // 70-130% of base size
            const radius = this.size * radiusVariation;

            points.push({
                x: Math.cos(angle) * radius,
                y: Math.sin(angle) * radius
            });
        }

        return points;
    }

    /**
     * Draw the asteroid
     */
    draw(ctx) {
        ctx.save();

        // Move to asteroid position
        ctx.translate(this.x, this.y);

        // Draw asteroid body (rocky shape)
        ctx.beginPath();
        if (this.shapePoints.length > 0) {
            ctx.moveTo(this.shapePoints[0].x, this.shapePoints[0].y);
            for (let i = 1; i < this.shapePoints.length; i++) {
                ctx.lineTo(this.shapePoints[i].x, this.shapePoints[i].y);
            }
            ctx.closePath();
        }

        // Fill asteroid body
        ctx.fillStyle = this.color;
        ctx.fill();

        // Draw outline for definition
        ctx.strokeStyle = this.outlineColor;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Add some surface details
        ctx.strokeStyle = this.outlineColor;
        ctx.lineWidth = 1;
        for (let i = 0; i < 3; i++) {
            const angle = (i / 3) * Math.PI * 2;
            const innerRadius = this.size * 0.3;
            const outerRadius = this.size * 0.7;
            ctx.beginPath();
            ctx.moveTo(Math.cos(angle) * innerRadius, Math.sin(angle) * innerRadius);
            ctx.lineTo(Math.cos(angle) * outerRadius, Math.sin(angle) * outerRadius);
            ctx.stroke();
        }

        ctx.restore();
    }

    /**
     * Draw text on asteroid
     */
    drawText(ctx) {
        ctx.save();

        // Move to asteroid position
        ctx.translate(this.x, this.y);

        // Draw text background circle for better readability
        ctx.beginPath();
        ctx.arc(0, 0, this.size * 0.6, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fill();

        // Draw text
        ctx.fillStyle = this.textColor;
        ctx.font = '24px Arial Black';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.text, 0, 0);

        // Add text outline for better visibility
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        ctx.strokeText(this.text, 0, 0);

        ctx.restore();
    }

    /**
     * Update asteroid movement
     */
    update(deltaTime) {
        // Move toward target
        this.x += this.velocityX * (deltaTime / 1000);
        this.y += this.velocityY * (deltaTime / 1000);
    }

    /**
     * Set movement target and calculate velocity
     */
    setTarget(targetX, targetY) {
        this.targetX = targetX;
        this.targetY = targetY;

        // Calculate direction vector
        const dx = targetX - this.x;
        const dy = targetY - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance > 0) {
            // Normalize and apply speed
            this.velocityX = (dx / distance) * this.speed;
            this.velocityY = (dy / distance) * this.speed;
        }
    }

    /**
     * Check if asteroid has reached center
     */
    hasReachedCenter() {
        const dx = this.x - this.targetX;
        const dy = this.y - this.targetY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance < this.size;
    }

    /**
     * Get collision bounds
     */
    getCollisionBounds() {
        return {
            x: this.x,
            y: this.y,
            radius: this.collisionRadius
        };
    }

    /**
     * Check collision with point
     */
    collidesWith(x, y, radius = 0) {
        const dx = this.x - x;
        const dy = this.y - y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance <= (this.collisionRadius + radius);
    }

    /**
     * Draw collision bounds for debugging
     */
    drawCollisionBounds(ctx) {
        ctx.save();
        ctx.strokeStyle = '#ff0000';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.collisionRadius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }
}

/**
 * Ship class for the player's ship
 */
class Ship {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.rotation = 0; // Current rotation in radians
        this.targetRotation = 0; // Target rotation for smooth interpolation
        this.rotationSpeed = 4; // Rotation speed in radians per second
        this.size = 20; // Base size for scaling
        this.color = '#00ccff'; // Bright cyan for visibility
        this.outlineColor = '#ffffff'; // White outline
        this.thrusterColor = '#ff6600'; // Orange thruster

        // Collision bounds (circular for simplicity)
        this.collisionRadius = this.size * 0.8; // Slightly smaller than visual size
    }

    /**
     * Draw the ship
     */
    draw(ctx) {
        ctx.save();

        // Move to ship position and rotate
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);

        // Draw ship body (triangular spaceship)
        ctx.beginPath();
        ctx.moveTo(this.size, 0); // Nose pointing right
        ctx.lineTo(-this.size * 0.7, -this.size * 0.6); // Left wing
        ctx.lineTo(-this.size * 0.4, 0); // Back center
        ctx.lineTo(-this.size * 0.7, this.size * 0.6); // Right wing
        ctx.closePath();

        // Fill ship body
        ctx.fillStyle = this.color;
        ctx.fill();

        // Draw white outline for visibility
        ctx.strokeStyle = this.outlineColor;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Draw cockpit window
        ctx.beginPath();
        ctx.arc(this.size * 0.3, 0, this.size * 0.25, 0, Math.PI * 2);
        ctx.fillStyle = '#4488ff'; // Lighter blue for cockpit
        ctx.fill();
        ctx.strokeStyle = this.outlineColor;
        ctx.lineWidth = 1;
        ctx.stroke();

        // Draw wing details
        ctx.strokeStyle = this.outlineColor;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-this.size * 0.2, -this.size * 0.3);
        ctx.lineTo(-this.size * 0.6, -this.size * 0.4);
        ctx.moveTo(-this.size * 0.2, this.size * 0.3);
        ctx.lineTo(-this.size * 0.6, this.size * 0.4);
        ctx.stroke();

        ctx.restore();
    }

    /**
     * Update ship rotation (called every frame)
     */
    update(deltaTime) {
        // Smooth rotation interpolation
        if (Math.abs(this.targetRotation - this.rotation) > 0.01) {
            console.log(`🔄 Ship rotating: current=${(this.rotation * 180 / Math.PI).toFixed(1)}° target=${(this.targetRotation * 180 / Math.PI).toFixed(1)}°`);

            // Calculate shortest rotation direction
            let rotationDiff = this.targetRotation - this.rotation;

            // Handle 360-degree wrap-around
            while (rotationDiff > Math.PI) rotationDiff -= 2 * Math.PI;
            while (rotationDiff < -Math.PI) rotationDiff += 2 * Math.PI;

            // Apply rotation speed with delta time
            const rotationStep = this.rotationSpeed * (deltaTime / 1000);
            const actualRotation = Math.sign(rotationDiff) * Math.min(Math.abs(rotationDiff), rotationStep);

            this.rotation += actualRotation;

            // Normalize rotation to 0-2π range
            this.rotation = ((this.rotation % (2 * Math.PI)) + (2 * Math.PI)) % (2 * Math.PI);
        }
    }

    /**
     * Set target rotation angle (in degrees) for smooth rotation
     */
    setTargetRotation(degrees) {
        this.targetRotation = (degrees * Math.PI / 180) % (2 * Math.PI);
        if (this.targetRotation < 0) this.targetRotation += 2 * Math.PI;
    }

    /**
     * Set rotation angle immediately (in degrees, no interpolation)
     */
    setRotation(degrees) {
        this.rotation = (degrees * Math.PI / 180) % (2 * Math.PI);
        if (this.rotation < 0) this.rotation += 2 * Math.PI;
        this.targetRotation = this.rotation;
    }

    /**
     * Get current rotation in degrees
     */
    getRotationDegrees() {
        return (this.rotation * 180 / Math.PI) % 360;
    }

    /**
     * Get target rotation in degrees
     */
    getTargetRotationDegrees() {
        return (this.targetRotation * 180 / Math.PI) % 360;
    }

    /**
     * Check if ship is currently rotating
     */
    isRotating() {
        return Math.abs(this.targetRotation - this.rotation) > 0.01;
    }

    /**
     * Set rotation speed (radians per second)
     */
    setRotationSpeed(radiansPerSecond) {
        this.rotationSpeed = radiansPerSecond;
    }

    /**
     * Set ship position (for centering)
     */
    setPosition(x, y) {
        this.x = x;
        this.y = y;
    }

    /**
     * Get collision bounds
     */
    getCollisionBounds() {
        return {
            x: this.x,
            y: this.y,
            radius: this.collisionRadius
        };
    }

    /**
     * Check collision with point
     */
    collidesWith(x, y, radius = 0) {
        const dx = this.x - x;
        const dy = this.y - y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance <= (this.collisionRadius + radius);
    }

    /**
     * Draw collision bounds for debugging
     */
    drawCollisionBounds(ctx) {
        ctx.save();
        ctx.strokeStyle = '#ff0000';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.collisionRadius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }
}

/**
 * Large explosion particle for dramatic game over effect
 */
class ExplosionParticle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 10 + 5; // 5-15 pixels
        this.color = color;
        this.life = 1.0; // Full life
        this.maxLife = 1.0;
        this.decay = 0.3 + Math.random() * 0.2; // 0.3-0.5 decay rate

        // Dramatic explosion velocity
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 300 + 100; // 100-400 pixels/second
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;

        // Gravity and drag for realistic effect
        this.gravity = 50; // Slight downward pull
        this.drag = 0.98; // Air resistance
    }

    update(deltaTime) {
        const deltaSeconds = deltaTime / 1000;

        // Apply physics
        this.vx *= this.drag;
        this.vy *= this.drag;
        this.vy += this.gravity * deltaSeconds;

        // Move particle
        this.x += this.vx * deltaSeconds;
        this.y += this.vy * deltaSeconds;

        // Size decreases over time
        this.size *= 0.995;

        // Decay life
        this.life -= this.decay * deltaSeconds;

        // Return false when particle should be removed
        return this.life > 0 && this.size > 0.5;
    }

    draw(ctx) {
        ctx.save();

        // Set opacity based on life
        ctx.globalAlpha = Math.max(0, this.life);

        // Draw particle with glow effect
        const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size);
        gradient.addColorStop(0, this.color);
        gradient.addColorStop(1, 'transparent');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}

/**
 * Game states enum
 */
const GameState = {
    START_SCREEN: 'start_screen',
    DIFFICULTY_SELECT: 'difficulty_select',
    PLAYING: 'playing',
    PAUSED: 'paused',
    EXPLODING: 'exploding',
    GAME_OVER: 'game_over'
};

class TypingAsteroids {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.gameRunning = false;
        this.lastTime = 0;
        this.animationId = null;

        // Game state management
        this.gameState = GameState.START_SCREEN;

        // Difficulty system
        this.selectedDifficulty = 1; // 1-5, selected on difficulty screen

        // Explosion state management
        this.explosionStartTime = 0;
        this.explosionDuration = 3000; // 3 seconds
        this.explosionParticles = [];
        this.screenFlash = 0; // Flash intensity (0-1)

        // FPS tracking
        this.fps = 0;
        this.frameCount = 0;
        this.lastFpsUpdate = 0;
        this.showFPS = false; // Hidden by default, toggle with F12
        this.actualFrameTime = 0; // Track actual frame time

        // Target FPS (60 FPS = ~16.67ms per frame)
        this.targetFPS = 60;
        this.targetFrameTime = 1000 / this.targetFPS;

        // Game objects
        this.ship = null;
        this.asteroids = [];
        this.projectiles = [];
        this.particles = [];
        this.showCollisionBounds = false; // Debug option

        // Asteroid spawning
        this.spawnRate = 2000; // Milliseconds between spawns
        this.lastSpawnTime = 0;
        this.spawningEnabled = true;
        this.minSpawnDistance = 100; // Minimum distance between asteroids
        this.asteroidSpeed = 50; // Pixels per second (adjusted by level progression)

        // Input system
        this.inputBuffer = '';
        this.lastInputTime = 0;
        this.inputFeedback = {
            type: 'none', // 'correct', 'incorrect', 'none'
            message: '',
            displayTime: 0
        };

        // Targeting system
        this.targetedAsteroid = null;
        this.matchingAsteroids = [];

        // Scoring system
        this.score = 0;
        this.basePointsPerAsteroid = 10;
        this.totalTyped = 0;
        this.correctStrikes = 0;
        this.missedAsteroids = 0;

        // Level system
        this.currentLevel = 1;
        this.pointsPerLevel = 100; // Points needed to advance to next level
        this.lastLevelUpScore = 0; // Score at which last level up occurred

        // Lives system
        this.lives = 3; // Player starts with 3 lives
        this.maxLives = 3; // Maximum lives for reference
        this.gameOver = false; // Track game over state

        // High score system
        this.highScores = [];
        this.maxHighScores = 10; // Store top 10 scores
        this.highScoreKey = 'asterwords-high-scores'; // localStorage key
        this.isNewHighScore = false; // Track if current game achieved high score

        // Audio system
        this.audioContext = null;
        this.audioEnabled = true;
        this.volume = 0.3; // Default volume (30%)
        this.backgroundAudioEnabled = true;
        this.backgroundVolume = 0.1; // Very subtle background (10%)
        this.backgroundNodes = null; // Will hold background audio nodes

        // Text complexity system with 5 difficulty levels
        this.difficultyLevels = {
            1: {
                name: 'CADET',
                description: 'Single letters',
                textPool: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
            },
            2: {
                name: 'PILOT',
                description: '2-3 letter words',
                textPool: ['CAT', 'DOG', 'RUN', 'SUN', 'FUN', 'BIG', 'RED', 'TOP', 'HOT', 'CUT', 'BAT', 'HAT', 'MAP', 'PEN', 'BOX', 'FOX', 'EGG', 'JAR', 'KEY', 'NET', 'OWL', 'PIG', 'RAT', 'VAN', 'WAR', 'YAK', 'ZOO', 'BAG', 'BED', 'BUS']
            },
            3: {
                name: 'COMMANDER',
                description: '4-5 letter words',
                textPool: ['JUMP', 'PLAY', 'BOOK', 'TREE', 'BLUE', 'FAST', 'HELP', 'WORK', 'TIME', 'GOOD', 'STAR', 'MOON', 'FIRE', 'WATER', 'SPACE', 'EARTH', 'LIGHT', 'HEART', 'SMILE', 'BRAVE', 'HAPPY', 'MAGIC', 'PEACE', 'SUPER', 'NINJA', 'POWER', 'DREAM', 'CANDY', 'PIZZA', 'MUSIC']
            },
            4: {
                name: 'CAPTAIN',
                description: '6-8 letter words',
                textPool: ['COMPUTER', 'AMAZING', 'AWESOME', 'FANTASTIC', 'LEARNING', 'STUDENT', 'TEACHER', 'TYPING', 'PRACTICE', 'KEYBOARD', 'ADVENTURE', 'SCIENCE', 'MYSTERY', 'RAINBOW', 'THUNDER', 'CRYSTAL', 'WARRIOR', 'KINGDOM', 'JOURNEY', 'FREEDOM', 'VICTORY', 'COURAGE', 'WISDOM', 'FRIENDS', 'PLANETS', 'ROCKETS', 'ROBOTS', 'DRAGONS', 'CASTLE', 'MAGIC']
            },
            5: {
                name: 'ADMIRAL',
                description: '9+ letter words',
                textPool: ['EDUCATION', 'INCREDIBLE', 'SPECTACULAR', 'MAGNIFICENT', 'OUTSTANDING', 'EXTRAORDINARY', 'IMAGINATION', 'EXPLORATION', 'CONSTELLATION', 'TECHNOLOGY', 'ADVENTURE', 'EXCELLENCE', 'DETERMINATION', 'PERSEVERANCE', 'ACHIEVEMENT', 'CELEBRATION', 'IMAGINATION', 'INSPIRATION', 'MOTIVATION', 'APPRECIATION', 'ACCELERATION', 'COMMUNICATION', 'ORGANIZATION', 'TRANSFORMATION', 'UNDERSTANDING', 'BREAKTHROUGH', 'MASTERPIECE', 'WONDERLAND', 'SUPERHERO', 'ENCYCLOPEDIA']
            }
        };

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
        this.loadHighScores();
        this.initAudio();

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

        // Initialize or update ship position at exact center
        if (!this.ship) {
            this.ship = new Ship(this.displayWidth / 2, this.displayHeight / 2);
            console.log(`Ship created at center: (${this.displayWidth / 2}, ${this.displayHeight / 2})`);
        } else {
            // Update existing ship position to new center
            this.ship.setPosition(this.displayWidth / 2, this.displayHeight / 2);
            console.log(`Ship repositioned to center: (${this.displayWidth / 2}, ${this.displayHeight / 2})`);
        }

        console.log(`Canvas initialized: ${this.displayWidth}x${this.displayHeight} (DPR: ${dpr})`);

        // Verify ship centering
        this.verifyShipCentering();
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

        // Handle clicks for start screen
        this.canvas.addEventListener('click', (e) => this.handleClick(e));

        document.addEventListener('visibilitychange', () => {
            if (document.hidden && this.gameState === GameState.PLAYING) {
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
        // Handle start screen controls
        if (this.gameState === GameState.START_SCREEN) {
            if (event.code === 'Space') {
                event.preventDefault();
                this.showDifficultySelect();
                return;
            }
        }

        // Handle difficulty selection controls
        if (this.gameState === GameState.DIFFICULTY_SELECT) {
            if (event.code >= 'Digit1' && event.code <= 'Digit5') {
                event.preventDefault();
                const difficulty = parseInt(event.code.slice(-1));
                this.selectDifficulty(difficulty);
                return;
            }
            if (event.code === 'Escape') {
                event.preventDefault();
                this.gameState = GameState.START_SCREEN;
                return;
            }
        }

        // Handle pause screen controls
        if (this.gameState === GameState.PAUSED) {
            if (event.code === 'Space' || event.code === 'Escape') {
                event.preventDefault();
                this.resume();
                return;
            }
        }

        // Handle game over screen controls
        if (this.gameState === GameState.GAME_OVER) {
            if (event.code === 'Space') {
                event.preventDefault();
                this.restartGame();
                return;
            }
        }

        // Only prevent default for non-typing control keys (removed digits since they're typing keys)
        const controlKeys = ['Escape', 'F1', 'F2', 'F3', 'F4', 'F5', 'F12', 'ArrowLeft', 'ArrowRight', 'Space'];

        if (controlKeys.includes(event.code)) {
            event.preventDefault();
        }

        // Handle typing input for gameplay (only when playing)
        if (this.gameState === GameState.PLAYING && this.isTypingKey(event)) {
            this.handleTypingInput(event);
            return;
        }

        // Game loop control keys for testing (using non-typing keys)
        switch (event.code) {
            case 'Escape':
                // ESC for pause/resume (won't conflict with typing)
                if (this.gameState === GameState.PLAYING) {
                    this.pause();
                } else if (this.gameState === GameState.PAUSED) {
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
            case 'ArrowLeft':
                // Test ship rotation (left) - smooth rotation
                if (this.ship) {
                    this.ship.setTargetRotation(this.ship.getTargetRotationDegrees() - 45);
                }
                break;
            case 'ArrowRight':
                // Test ship rotation (right) - smooth rotation
                if (this.ship) {
                    this.ship.setTargetRotation(this.ship.getTargetRotationDegrees() + 45);
                }
                break;
            case 'KeyC':
                // Toggle collision bounds display
                this.showCollisionBounds = !this.showCollisionBounds;
                console.log(`Collision bounds display: ${this.showCollisionBounds ? 'ON' : 'OFF'}`);
                break;
            case 'KeyV':
                // Verify ship centering
                this.verifyShipCentering();
                break;
            case 'F1':
                // Point ship to 0 degrees (right)
                if (this.ship) {
                    this.ship.setTargetRotation(0);
                }
                break;
            case 'F2':
                // Point ship to 90 degrees (down)
                if (this.ship) {
                    this.ship.setTargetRotation(90);
                }
                break;
            case 'F3':
                // Point ship to 180 degrees (left)
                if (this.ship) {
                    this.ship.setTargetRotation(180);
                }
                break;
            case 'F4':
                // Point ship to 270 degrees (up)
                if (this.ship) {
                    this.ship.setTargetRotation(270);
                }
                break;
            case 'KeyS':
                // Manual spawn for testing
                this.spawnAsteroid();
                console.log(`Manual spawn: ${this.asteroids.length} asteroids on screen`);
                break;
            case 'KeyT':
                // Test targeting - force target first asteroid
                if (this.asteroids.length > 0) {
                    this.targetedAsteroid = this.asteroids[0];
                    console.log(`🧪 FORCED TARGET: ${this.targetedAsteroid.text} at (${this.targetedAsteroid.x}, ${this.targetedAsteroid.y})`);
                    this.updateShipTargeting();
                } else {
                    console.log('No asteroids to target');
                }
                break;
            case 'KeyR':
                // Reset game stats for testing
                this.resetGameStats();
                this.clearAsteroids();
                break;
            case 'KeyZ':
                // Toggle rotation speed (fast/slow)
                if (this.ship) {
                    const currentSpeed = this.ship.rotationSpeed;
                    const newSpeed = currentSpeed === 4 ? 1 : 4;
                    this.ship.setRotationSpeed(newSpeed);
                    console.log(`Rotation speed: ${newSpeed} rad/s`);
                }
                break;
            case 'KeyM':
                // Toggle audio mute (only when Ctrl is held to avoid typing conflicts)
                if (event.ctrlKey) {
                    event.preventDefault();
                    this.toggleAudio();
                }
                break;
            case 'KeyB':
                // Toggle background audio (only when Ctrl is held to avoid typing conflicts)
                if (event.ctrlKey) {
                    event.preventDefault();
                    this.toggleBackgroundAudio();
                }
                break;
            case 'KeyA':
                // Toggle asteroid spawning
                this.toggleAsteroidSpawning();
                break;
            case 'KeyX':
                // Clear all asteroids
                this.clearAsteroids();
                break;
            case 'KeyZ':
                // Spawn one asteroid manually
                this.spawnAsteroid();
                break;
            case 'Backspace':
                // Clear input buffer
                this.clearInputBuffer();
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
     * Handle mouse clicks
     */
    handleClick(event) {
        // Handle click to start game from start screen
        if (this.gameState === GameState.START_SCREEN) {
            this.showDifficultySelect();
        }
        // Handle click to restart from game over screen
        else if (this.gameState === GameState.GAME_OVER) {
            this.restartGame();
        }
    }

    /**
     * Start the game loop (but not necessarily gameplay)
     */
    start() {
        if (!this.gameRunning) {
            this.gameRunning = true;
            this.lastTime = performance.now();
            this.lastFpsUpdate = this.lastTime;
            this.frameCount = 0;
            this.gameLoop();
            console.log('Game loop started');
        }
    }

    /**
     * Show difficulty selection screen
     */
    showDifficultySelect() {
        this.gameState = GameState.DIFFICULTY_SELECT;
        console.log('Transitioning to difficulty selection');
    }

    /**
     * Select difficulty and start game
     */
    selectDifficulty(difficulty) {
        if (difficulty >= 1 && difficulty <= 5) {
            this.selectedDifficulty = difficulty;
            this.startGame();
            console.log(`Difficulty selected: ${this.difficultyLevels[difficulty].name} (Level ${difficulty})`);
        }
    }

    /**
     * Start actual gameplay (transition from difficulty selection to playing)
     */
    startGame() {
        if (this.gameState === GameState.DIFFICULTY_SELECT) {
            this.gameState = GameState.PLAYING;
            this.resetGame();
            console.log('Game started - transitioning to playing state');

            // Start background audio
            this.startBackgroundAudio();

            // Spawn initial asteroids after a brief delay
            setTimeout(() => {
                this.spawnAsteroid();
                this.spawnAsteroid();
                console.log(`🚀 Auto-spawned 2 asteroids for gameplay. Total asteroids: ${this.asteroids.length}`);
                console.log(`📍 Ship at: (${this.ship?.x}, ${this.ship?.y})`);
            }, 1000);
        }
    }

    /**
     * Reset game state to initial values
     */
    resetGame() {
        // Clear all game objects
        this.asteroids = [];
        this.projectiles = [];
        this.particles = [];
        this.explosionParticles = [];
        this.screenFlash = 0;

        // Reset game state
        this.score = 0;
        this.lives = this.maxLives;
        this.currentLevel = 1;
        this.gameOver = false;
        this.lastLevelUpScore = 0;
        this.isNewHighScore = false;

        // Reset input and targeting
        this.inputBuffer = '';
        this.targetedAsteroid = null;
        this.matchingAsteroids = [];
        this.inputFeedback = {
            type: 'none',
            message: '',
            displayTime: 0
        };

        // Reset scoring stats
        this.totalTyped = 0;
        this.correctStrikes = 0;
        this.missedAsteroids = 0;

        // Reset spawning
        this.lastSpawnTime = 0;
        this.spawningEnabled = true;

        console.log('Game state reset');
    }

    /**
     * Handle game over when lives reach zero
     */
    handleGameOver() {
        this.gameState = GameState.EXPLODING;
        this.explosionStartTime = performance.now();
        this.gameOver = true;
        console.log('Game Over! Final score:', this.score, 'Level reached:', this.currentLevel);

        // Stop background audio
        this.stopBackgroundAudio();

        // Trigger dramatic explosion
        this.createScreenExplosion();

        // Check if this is a high score and save it
        const accuracy = this.getAccuracy();
        this.isNewHighScore = this.isHighScore(this.score);
        if (this.isNewHighScore) {
            const rank = this.addHighScore(this.score, this.currentLevel, accuracy);
            console.log(`🏆 NEW HIGH SCORE! Rank #${rank}`);
        }

        // Stop spawning new asteroids
        this.spawningEnabled = false;

        // Clear any existing input
        this.inputBuffer = '';
        this.targetedAsteroid = null;
        this.matchingAsteroids = [];
    }

    /**
     * Restart the game from game over screen
     */
    restartGame() {
        console.log('Restarting game...');
        this.gameState = GameState.PLAYING;
        this.resetGame();

        // Start background audio
        this.startBackgroundAudio();

        // Spawn initial asteroids after a brief delay
        setTimeout(() => {
            this.spawnAsteroid();
            this.spawnAsteroid();
            console.log(`🚀 Game restarted with 2 asteroids. Total asteroids: ${this.asteroids.length}`);
        }, 500);
    }

    /**
     * Load high scores from localStorage
     */
    loadHighScores() {
        try {
            const saved = localStorage.getItem(this.highScoreKey);
            if (saved) {
                this.highScores = JSON.parse(saved);
                console.log('High scores loaded:', this.highScores.length, 'entries');
            } else {
                this.highScores = [];
                console.log('No saved high scores found');
            }
        } catch (error) {
            console.warn('Failed to load high scores:', error);
            this.highScores = [];
        }
    }

    /**
     * Save high scores to localStorage
     */
    saveHighScores() {
        try {
            localStorage.setItem(this.highScoreKey, JSON.stringify(this.highScores));
            console.log('High scores saved:', this.highScores.length, 'entries');
        } catch (error) {
            console.warn('Failed to save high scores:', error);
        }
    }

    /**
     * Add a new high score
     */
    addHighScore(score, level, accuracy) {
        const newScore = {
            score: score,
            level: level,
            accuracy: accuracy,
            date: new Date().toISOString().split('T')[0] // YYYY-MM-DD format
        };

        // Add to array
        this.highScores.push(newScore);

        // Sort by score (descending)
        this.highScores.sort((a, b) => b.score - a.score);

        // Keep only top scores
        if (this.highScores.length > this.maxHighScores) {
            this.highScores = this.highScores.slice(0, this.maxHighScores);
        }

        // Save to localStorage
        this.saveHighScores();

        console.log('New high score added:', newScore);
        return this.highScores.findIndex(s => s === newScore) + 1; // Return rank
    }

    /**
     * Check if current score qualifies as high score
     */
    isHighScore(score) {
        return this.highScores.length < this.maxHighScores ||
               score > this.highScores[this.highScores.length - 1].score;
    }

    /**
     * Initialize audio system
     */
    initAudio() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            console.log('Audio system initialized');
        } catch (error) {
            console.warn('Audio not supported:', error);
            this.audioEnabled = false;
        }
    }

    /**
     * Play laser firing sound effect
     */
    playLaserSound() {
        if (!this.audioEnabled || !this.audioContext) return;

        try {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);

            // Laser sound: quick frequency sweep
            oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(200, this.audioContext.currentTime + 0.1);

            // Volume envelope
            gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(this.volume * 0.3, this.audioContext.currentTime + 0.01);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.1);

            oscillator.type = 'square';
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.1);
        } catch (error) {
            console.warn('Error playing laser sound:', error);
        }
    }

    /**
     * Play asteroid destruction sound effect
     */
    playExplosionSound() {
        if (!this.audioEnabled || !this.audioContext) return;

        try {
            // Create multiple oscillators for richer explosion sound
            for (let i = 0; i < 3; i++) {
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();

                oscillator.connect(gainNode);
                gainNode.connect(this.audioContext.destination);

                // Different frequency ranges for each oscillator
                const baseFreq = 100 + (i * 50);
                oscillator.frequency.setValueAtTime(baseFreq, this.audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(20, this.audioContext.currentTime + 0.3);

                // Volume envelope
                gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
                gainNode.gain.linearRampToValueAtTime(this.volume * 0.2, this.audioContext.currentTime + 0.01);
                gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.3);

                oscillator.type = 'sawtooth';
                oscillator.start(this.audioContext.currentTime + (i * 0.02));
                oscillator.stop(this.audioContext.currentTime + 0.3);
            }
        } catch (error) {
            console.warn('Error playing explosion sound:', error);
        }
    }

    /**
     * Play dramatic explosion sound for game over
     */
    playDramaticExplosion() {
        if (!this.audioEnabled || !this.audioContext) return;

        try {
            // Layer 1: Initial flash/bang (bright high frequency)
            const flash = this.audioContext.createOscillator();
            const flashGain = this.audioContext.createGain();
            flash.connect(flashGain);
            flashGain.connect(this.audioContext.destination);
            flash.frequency.setValueAtTime(2000, this.audioContext.currentTime);
            flash.frequency.exponentialRampToValueAtTime(100, this.audioContext.currentTime + 0.1);
            flashGain.gain.setValueAtTime(0, this.audioContext.currentTime);
            flashGain.gain.linearRampToValueAtTime(this.volume * 0.4, this.audioContext.currentTime + 0.005);
            flashGain.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.2);
            flash.type = 'square';
            flash.start(this.audioContext.currentTime);
            flash.stop(this.audioContext.currentTime + 0.2);

            // Layer 2: Deep rumbling bass (main explosion)
            const rumble = this.audioContext.createOscillator();
            const rumbleGain = this.audioContext.createGain();
            rumble.connect(rumbleGain);
            rumbleGain.connect(this.audioContext.destination);
            rumble.frequency.setValueAtTime(60, this.audioContext.currentTime);
            rumble.frequency.exponentialRampToValueAtTime(20, this.audioContext.currentTime + 2.0);
            rumbleGain.gain.setValueAtTime(0, this.audioContext.currentTime);
            rumbleGain.gain.linearRampToValueAtTime(this.volume * 0.3, this.audioContext.currentTime + 0.1);
            rumbleGain.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 2.5);
            rumble.type = 'sawtooth';
            rumble.start(this.audioContext.currentTime + 0.05);
            rumble.stop(this.audioContext.currentTime + 2.5);

            // Layer 3: Crackling debris (noise layer)
            const noise = this.audioContext.createOscillator();
            const noiseGain = this.audioContext.createGain();
            noise.connect(noiseGain);
            noiseGain.connect(this.audioContext.destination);
            noise.frequency.setValueAtTime(800, this.audioContext.currentTime);
            noise.frequency.exponentialRampToValueAtTime(100, this.audioContext.currentTime + 1.5);
            noiseGain.gain.setValueAtTime(0, this.audioContext.currentTime);
            noiseGain.gain.linearRampToValueAtTime(this.volume * 0.15, this.audioContext.currentTime + 0.3);
            noiseGain.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 1.8);
            noise.type = 'sawtooth';
            noise.start(this.audioContext.currentTime + 0.2);
            noise.stop(this.audioContext.currentTime + 1.8);

            console.log('🔊 Playing dramatic explosion sound');
        } catch (error) {
            console.warn('Error playing dramatic explosion sound:', error);
        }
    }

    /**
     * Toggle audio on/off
     */
    toggleAudio() {
        this.audioEnabled = !this.audioEnabled;

        if (!this.audioEnabled) {
            // Stop background audio when muting all audio
            this.stopBackgroundAudio();
        } else if (this.gameState === GameState.PLAYING) {
            // Restart background audio when unmuting during gameplay
            this.startBackgroundAudio();
        }

        console.log(`Audio: ${this.audioEnabled ? 'ON' : 'OFF'}`);
        return this.audioEnabled;
    }

    /**
     * Set audio volume (0.0 to 1.0)
     */
    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));
        console.log(`Volume set to: ${Math.round(this.volume * 100)}%`);
    }

    /**
     * Start ambient background audio
     */
    startBackgroundAudio() {
        if (!this.audioEnabled || !this.backgroundAudioEnabled || !this.audioContext || this.backgroundNodes) {
            return; // Already playing or audio disabled
        }

        try {
            // Create multiple layers for rich ambient sound
            this.backgroundNodes = {
                oscillators: [],
                gainNodes: [],
                masterGain: this.audioContext.createGain()
            };

            // Master gain node
            this.backgroundNodes.masterGain.connect(this.audioContext.destination);
            this.backgroundNodes.masterGain.gain.setValueAtTime(this.backgroundVolume, this.audioContext.currentTime);

            // Layer 1: Deep space drone (very low frequency)
            const drone1 = this.audioContext.createOscillator();
            const droneGain1 = this.audioContext.createGain();
            drone1.frequency.setValueAtTime(40, this.audioContext.currentTime);
            drone1.type = 'sine';
            droneGain1.gain.setValueAtTime(0.3, this.audioContext.currentTime);
            drone1.connect(droneGain1);
            droneGain1.connect(this.backgroundNodes.masterGain);

            // Layer 2: Mid-range ambience
            const drone2 = this.audioContext.createOscillator();
            const droneGain2 = this.audioContext.createGain();
            drone2.frequency.setValueAtTime(80, this.audioContext.currentTime);
            drone2.type = 'triangle';
            droneGain2.gain.setValueAtTime(0.2, this.audioContext.currentTime);
            drone2.connect(droneGain2);
            droneGain2.connect(this.backgroundNodes.masterGain);

            // Layer 3: High-frequency shimmer with slow LFO
            const shimmer = this.audioContext.createOscillator();
            const shimmerGain = this.audioContext.createGain();
            const lfo = this.audioContext.createOscillator();
            const lfoGain = this.audioContext.createGain();

            shimmer.frequency.setValueAtTime(220, this.audioContext.currentTime);
            shimmer.type = 'sine';
            lfo.frequency.setValueAtTime(0.3, this.audioContext.currentTime); // Slow modulation
            lfo.type = 'sine';

            lfoGain.gain.setValueAtTime(0.05, this.audioContext.currentTime);
            shimmerGain.gain.setValueAtTime(0.15, this.audioContext.currentTime);

            lfo.connect(lfoGain);
            lfoGain.connect(shimmerGain.gain);
            shimmer.connect(shimmerGain);
            shimmerGain.connect(this.backgroundNodes.masterGain);

            // Store references and start
            this.backgroundNodes.oscillators = [drone1, drone2, shimmer, lfo];
            this.backgroundNodes.gainNodes = [droneGain1, droneGain2, shimmerGain, lfoGain];

            // Start all oscillators
            const now = this.audioContext.currentTime;
            this.backgroundNodes.oscillators.forEach(osc => osc.start(now));

            console.log('Background ambient audio started');
        } catch (error) {
            console.warn('Error starting background audio:', error);
            this.backgroundNodes = null;
        }
    }

    /**
     * Stop background audio
     */
    stopBackgroundAudio() {
        if (this.backgroundNodes && this.backgroundNodes.oscillators) {
            try {
                this.backgroundNodes.oscillators.forEach(osc => {
                    osc.stop();
                });
                this.backgroundNodes = null;
                console.log('Background audio stopped');
            } catch (error) {
                console.warn('Error stopping background audio:', error);
            }
        }
    }

    /**
     * Toggle background audio on/off
     */
    toggleBackgroundAudio() {
        this.backgroundAudioEnabled = !this.backgroundAudioEnabled;

        if (this.backgroundAudioEnabled && this.gameState === GameState.PLAYING) {
            this.startBackgroundAudio();
        } else {
            this.stopBackgroundAudio();
        }

        console.log(`Background Audio: ${this.backgroundAudioEnabled ? 'ON' : 'OFF'}`);
        return this.backgroundAudioEnabled;
    }

    /**
     * Set background audio volume (0.0 to 1.0)
     */
    setBackgroundVolume(volume) {
        this.backgroundVolume = Math.max(0, Math.min(1, volume));

        if (this.backgroundNodes && this.backgroundNodes.masterGain) {
            this.backgroundNodes.masterGain.gain.setValueAtTime(
                this.backgroundVolume,
                this.audioContext.currentTime
            );
        }

        console.log(`Background volume set to: ${Math.round(this.backgroundVolume * 100)}%`);
    }

    /**
     * Pause the game
     */
    pause() {
        if (this.gameState === GameState.PLAYING) {
            this.gameState = GameState.PAUSED;
            this.stopBackgroundAudio(); // Stop background audio when paused
            console.log('Game paused');
        }
    }

    /**
     * Resume the game
     */
    resume() {
        if (this.gameState === GameState.PAUSED) {
            this.gameState = GameState.PLAYING;
            this.lastTime = performance.now(); // Reset timing to prevent time jump
            this.startBackgroundAudio(); // Restart background audio when resumed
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
     * Verify ship is properly centered
     */
    verifyShipCentering() {
        if (this.ship) {
            const centerX = this.displayWidth / 2;
            const centerY = this.displayHeight / 2;
            const shipX = this.ship.x;
            const shipY = this.ship.y;

            console.log(`Canvas center: (${centerX}, ${centerY})`);
            console.log(`Ship position: (${shipX}, ${shipY})`);
            console.log(`Ship centered: ${shipX === centerX && shipY === centerY}`);

            return shipX === centerX && shipY === centerY;
        }
        return false;
    }

    /**
     * Spawn a new asteroid
     */
    spawnAsteroid() {
        if (!this.spawningEnabled) return;

        // Choose random edge to spawn from
        const edge = Math.floor(Math.random() * 4); // 0=top, 1=right, 2=bottom, 3=left
        let x, y;

        switch (edge) {
            case 0: // Top edge
                x = Math.random() * this.displayWidth;
                y = -50;
                break;
            case 1: // Right edge
                x = this.displayWidth + 50;
                y = Math.random() * this.displayHeight;
                break;
            case 2: // Bottom edge
                x = Math.random() * this.displayWidth;
                y = this.displayHeight + 50;
                break;
            case 3: // Left edge
                x = -50;
                y = Math.random() * this.displayHeight;
                break;
        }

        // Check if too close to other asteroids
        const tooClose = this.asteroids.some(asteroid => {
            const dx = asteroid.x - x;
            const dy = asteroid.y - y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            return distance < this.minSpawnDistance;
        });

        if (tooClose) {
            return; // Skip spawning this time
        }

        // Generate level-appropriate text
        const randomText = this.generateLevelAppropriateText();

        // Create asteroid
        const asteroid = new Asteroid(x, y, randomText);
        asteroid.speed = this.asteroidSpeed; // Set speed based on current level
        asteroid.setTarget(this.displayWidth / 2, this.displayHeight / 2);

        this.asteroids.push(asteroid);
        console.log(`Spawned asteroid "${randomText}" at (${x.toFixed(0)}, ${y.toFixed(0)})`);
    }

    /**
     * Update asteroid spawning
     */
    updateAsteroidSpawning(currentTime) {
        if (this.spawningEnabled && currentTime - this.lastSpawnTime > this.spawnRate) {
            this.spawnAsteroid();
            this.lastSpawnTime = currentTime;
        }
    }

    /**
     * Update all asteroids
     */
    updateAsteroids(deltaTime) {
        for (let i = this.asteroids.length - 1; i >= 0; i--) {
            const asteroid = this.asteroids[i];
            asteroid.update(deltaTime);

            // Check if asteroid reached center (collision with ship/center)
            if (asteroid.hasReachedCenter()) {
                console.log(`💀 Asteroid "${asteroid.text}" reached center!`);
                this.handleAsteroidReachCenter(asteroid);
                this.asteroids.splice(i, 1);
                continue;
            }

            // Remove asteroids that have gone off screen
            if (this.isAsteroidOffScreen(asteroid)) {
                console.log(`🌌 Asteroid "${asteroid.text}" went off-screen`);
                this.asteroids.splice(i, 1);
            }
        }
    }

    /**
     * Handle asteroid reaching center (player loses life)
     */
    handleAsteroidReachCenter(asteroid) {
        console.log(`💀 Asteroid "${asteroid.text}" reached center!`);

        // Track missed asteroids for scoring accuracy
        this.missedAsteroids++;

        console.log(`📊 Missed asteroids: ${this.missedAsteroids} | Current accuracy: ${this.getAccuracy()}%`);

        // Decrease lives when asteroid reaches center
        this.lives--;
        console.log(`💔 Life lost! Lives remaining: ${this.lives}`);

        // Play explosion sound for life lost
        this.playExplosionSound();

        // Check for game over
        if (this.lives <= 0) {
            this.handleGameOver();
        }

        // Show feedback for life lost
        this.setInputFeedback('incorrect', `Life Lost! ${this.lives} remaining`, 1500);
    }

    /**
     * Check if asteroid is off screen
     */
    isAsteroidOffScreen(asteroid) {
        const margin = 100;
        return asteroid.x < -margin ||
               asteroid.x > this.displayWidth + margin ||
               asteroid.y < -margin ||
               asteroid.y > this.displayHeight + margin;
    }

    /**
     * Toggle asteroid spawning
     */
    toggleAsteroidSpawning() {
        this.spawningEnabled = !this.spawningEnabled;
        console.log(`Asteroid spawning: ${this.spawningEnabled ? 'ON' : 'OFF'}`);
    }

    /**
     * Clear all asteroids
     */
    clearAsteroids() {
        this.asteroids = [];
        this.projectiles = [];
        this.particles = [];
        console.log('All asteroids, projectiles, and particles cleared');
    }

    /**
     * Reset game stats for new game
     */
    resetGameStats() {
        this.score = 0;
        this.totalTyped = 0;
        this.correctStrikes = 0;
        this.missedAsteroids = 0;
        this.currentLevel = 1;
        this.lastLevelUpScore = 0;
        console.log('Game stats reset');
    }

    /**
     * Check and handle level progression based on current score
     */
    checkLevelProgression() {
        const targetScore = this.lastLevelUpScore + this.pointsPerLevel;

        if (this.score >= targetScore) {
            const previousLevel = this.currentLevel;
            this.currentLevel++;
            this.lastLevelUpScore = targetScore;

            console.log(`🎉 LEVEL UP! Advanced from Level ${previousLevel} to Level ${this.currentLevel} at ${this.score} points`);

            // Provide feedback to player
            this.setInputFeedback('correct', `LEVEL UP! Now Level ${this.currentLevel}`, 2000);

            // Adjust difficulty based on new level (basic implementation)
            this.adjustDifficultyForLevel();

            return true; // Level increased
        }

        return false; // No level change
    }

    /**
     * Adjust game difficulty based on current level
     */
    adjustDifficultyForLevel() {
        // Adjust spawn rate based on level (faster spawning at higher levels)
        const baseSpawnRate = 2000; // Base spawn rate in milliseconds
        const reductionPerLevel = 40; // Reduce spawn time by 40ms per level (gentle increase)
        const minSpawnRate = 800; // Minimum spawn rate (reasonable minimum)

        this.spawnRate = Math.max(minSpawnRate, baseSpawnRate - (this.currentLevel - 1) * reductionPerLevel);

        // Adjust asteroid speed based on level
        const baseSpeed = 50; // Base speed in pixels per second
        const speedIncreasePerLevel = 5; // Increase speed by 5 pixels/second per level (gentle increase)
        const maxSpeed = 150; // Moderate maximum speed cap

        this.asteroidSpeed = Math.min(maxSpeed, baseSpeed + (this.currentLevel - 1) * speedIncreasePerLevel);

        // Spawn additional asteroids for higher levels to increase challenge
        if (this.currentLevel >= 5) {
            const bonusAsteroids = Math.floor((this.currentLevel - 4) / 3); // 1 extra per 3 levels starting at level 5
            for (let i = 0; i < bonusAsteroids && i < 2; i++) { // Max 2 bonus asteroids
                setTimeout(() => this.spawnAsteroid(), 600 + (i * 400)); // More spaced out spawning
            }
        }

        console.log(`🎯 Difficulty adjusted for Level ${this.currentLevel}: spawn rate = ${this.spawnRate}ms, asteroid speed = ${this.asteroidSpeed}px/s`);
    }

    /**
     * Generate text appropriate for the selected difficulty
     */
    generateLevelAppropriateText() {
        // Use selected difficulty level to determine text complexity
        const difficulty = this.difficultyLevels[this.selectedDifficulty];
        if (!difficulty) {
            // Fallback to easiest difficulty if invalid
            return this.difficultyLevels[1].textPool[0];
        }

        // Return random text from the selected difficulty's text pool
        const textPool = difficulty.textPool;
        return textPool[Math.floor(Math.random() * textPool.length)];
    }

    /**
     * Check if a key event is a typing key
     */
    isTypingKey(event) {
        // Check for letter keys (a-z, A-Z)
        if (event.code.startsWith('Key') && event.code.length === 4) {
            return true;
        }

        // Check for number keys (0-9)
        if (event.code.startsWith('Digit') && event.code.length === 6) {
            return true;
        }

        // Check for space
        if (event.code === 'Space') {
            return true;
        }

        return false;
    }

    /**
     * Handle typing input for gameplay
     */
    handleTypingInput(event) {
        const char = event.key;
        const currentTime = performance.now();

        // Prevent default for space to avoid page scrolling
        if (event.code === 'Space') {
            event.preventDefault();
        }

        // Add character to input buffer
        this.addToInputBuffer(char, currentTime);

        console.log(`🎮 TYPED: "${char}" | Buffer: "${this.inputBuffer}" | Asteroids on screen: ${this.asteroids.length}`);
        console.log(`🎯 Available asteroid texts: [${this.asteroids.map(a => a.text).join(', ')}]`);
    }

    /**
     * Add character to input buffer
     */
    addToInputBuffer(char, currentTime) {
        // Add character to buffer
        this.inputBuffer += char;
        this.lastInputTime = currentTime;
        this.totalTyped++;

        // Validate input against asteroids
        this.validateInput();
    }

    /**
     * Clear input buffer
     */
    clearInputBuffer() {
        this.inputBuffer = '';
        this.clearInputFeedback();
        console.log('Input buffer cleared');
    }

    /**
     * Validate current input against asteroids
     */
    validateInput() {
        console.log(`Validating input: "${this.inputBuffer}"`);

        if (this.inputBuffer.length === 0) {
            this.clearTarget();
            this.clearInputFeedback();
            return;
        }

        // Find asteroids that match current input
        this.matchingAsteroids = this.findMatchingAsteroids(this.inputBuffer);
        console.log(`Found ${this.matchingAsteroids.length} matching asteroids for "${this.inputBuffer}"`);

        if (this.matchingAsteroids.length > 0) {
            // Select the best target (closest to center for now)
            this.selectBestTarget();

            console.log(`Selected target: ${this.targetedAsteroid?.text}, matches: ${this.matchingAsteroids.length}`);

            // Check for exact matches first
            const exactMatches = this.matchingAsteroids.filter(asteroid =>
                asteroid.text.toLowerCase() === this.inputBuffer.toLowerCase()
            );

            if (exactMatches.length > 0) {
                // Exact match found - set as target but don't destroy yet
                // The ship will rotate to face it, then we'll destroy it
                this.setInputFeedback('correct', `Complete match: ${this.targetedAsteroid.text} - Ship targeting!`);

                // Mark this asteroid for destruction after ship rotation
                this.targetedAsteroid.markedForDestruction = true;

                console.log(`✅ Exact match found: ${this.targetedAsteroid.text} - marked for destruction after targeting`);
                return;
            }

            // Partial match found
            this.setInputFeedback('correct', `Targeting: ${this.targetedAsteroid.text}`);
        } else {
            // No matches found
            this.clearTarget();
            this.setInputFeedback('incorrect', 'No target found');
            console.log(`No asteroids match "${this.inputBuffer}"`);
        }
    }

    /**
     * Find asteroids that start with the current input
     */
    findMatchingAsteroids(input) {
        return this.asteroids.filter(asteroid =>
            asteroid.text.toLowerCase().startsWith(input.toLowerCase())
        );
    }

    /**
     * Select the best target from matching asteroids
     */
    selectBestTarget() {
        if (this.matchingAsteroids.length === 0) {
            this.targetedAsteroid = null;
            console.log('No matching asteroids, clearing target');
            return;
        }

        // Priority 1: Exact matches
        const exactMatches = this.matchingAsteroids.filter(asteroid =>
            asteroid.text.toLowerCase() === this.inputBuffer.toLowerCase()
        );

        if (exactMatches.length > 0) {
            this.targetedAsteroid = this.findClosestToCenter(exactMatches);
            console.log(`Selected exact match target: "${this.targetedAsteroid.text}"`);
            return;
        }

        // Priority 2: Closest to center among partial matches
        this.targetedAsteroid = this.findClosestToCenter(this.matchingAsteroids);
        console.log(`Selected partial match target: "${this.targetedAsteroid.text}" from ${this.matchingAsteroids.length} matches`);
    }

    /**
     * Find asteroid closest to screen center
     */
    findClosestToCenter(asteroids) {
        const centerX = this.displayWidth / 2;
        const centerY = this.displayHeight / 2;

        return asteroids.reduce((closest, asteroid) => {
            const distToCenter = Math.sqrt(
                Math.pow(asteroid.x - centerX, 2) + Math.pow(asteroid.y - centerY, 2)
            );
            const closestDistToCenter = Math.sqrt(
                Math.pow(closest.x - centerX, 2) + Math.pow(closest.y - centerY, 2)
            );

            return distToCenter < closestDistToCenter ? asteroid : closest;
        });
    }

    /**
     * Clear current target
     */
    clearTarget() {
        this.targetedAsteroid = null;
        this.matchingAsteroids = [];
    }

    /**
     * Handle asteroid destruction
     */
    handleAsteroidDestruction(asteroid) {
        console.log(`💥 Destroying asteroid: ${asteroid.text}`);

        // Create explosion particles
        this.createExplosionEffect(asteroid.x, asteroid.y);

        // Play explosion sound effect
        this.playExplosionSound();

        // Calculate and award points
        const pointsAwarded = this.calculatePoints(asteroid);
        this.score += pointsAwarded;
        this.correctStrikes++;

        console.log(`🎯 Points awarded: ${pointsAwarded} | Total score: ${this.score} | Accuracy: ${this.getAccuracy()}%`);

        // Check for level progression
        const leveledUp = this.checkLevelProgression();

        // Remove asteroid from array
        const index = this.asteroids.indexOf(asteroid);
        if (index > -1) {
            this.asteroids.splice(index, 1);
        }

        // Clear target and input
        this.clearTarget();
        this.clearInputBuffer();

        // Create detailed feedback message (skip if leveled up, as level up message takes priority)
        if (!leveledUp) {
            const accuracy = this.getAccuracy();
            let bonusText = '';
            if (pointsAwarded > this.basePointsPerAsteroid) {
                bonusText = ' BONUS!';
            }

            this.setInputFeedback('correct', `+${pointsAwarded} points${bonusText} | Accuracy: ${accuracy}%`, 1500);
        }
    }

    /**
     * Calculate points for destroying an asteroid
     */
    calculatePoints(asteroid) {
        // Base points based on text length/difficulty
        const textLength = asteroid.text.length;
        let points = this.basePointsPerAsteroid * textLength;

        // Bonus for accuracy (percentage of correct vs total keystrokes)
        const accuracy = this.totalTyped > 0 ? (this.correctStrikes / this.totalTyped) : 1;
        if (accuracy >= 0.9) {
            points *= 1.5; // 50% bonus for 90%+ accuracy
        } else if (accuracy >= 0.8) {
            points *= 1.2; // 20% bonus for 80%+ accuracy
        }

        // Bonus for speed (if asteroid is still far from center)
        const centerX = this.displayWidth / 2;
        const centerY = this.displayHeight / 2;
        const distanceToCenter = Math.sqrt(
            Math.pow(asteroid.x - centerX, 2) + Math.pow(asteroid.y - centerY, 2)
        );
        const maxDistance = Math.sqrt(centerX * centerX + centerY * centerY);
        const distanceRatio = distanceToCenter / maxDistance;

        if (distanceRatio > 0.7) {
            points *= 1.3; // 30% bonus for hitting asteroid when far from center
        } else if (distanceRatio > 0.5) {
            points *= 1.1; // 10% bonus for hitting asteroid at medium distance
        }

        return Math.round(points);
    }

    /**
     * Get current accuracy percentage
     */
    getAccuracy() {
        return this.totalTyped > 0 ? Math.round((this.correctStrikes / this.totalTyped) * 100) : 100;
    }

    /**
     * Create explosion particles at the given position
     */
    createExplosionEffect(x, y) {
        const particleCount = 8; // Number of particles to create
        const colors = ['#ff6600', '#ff9900', '#ffcc00', '#ff3300']; // Orange/yellow explosion colors

        for (let i = 0; i < particleCount; i++) {
            const color = colors[Math.floor(Math.random() * colors.length)];
            const particle = new Particle(x, y, color);
            this.particles.push(particle);
        }

        console.log(`💫 Created ${particleCount} explosion particles at (${x.toFixed(0)}, ${y.toFixed(0)})`);
    }

    /**
     * Create dramatic screen-filling explosion effect for game over
     */
    createScreenExplosion() {
        const centerX = this.displayWidth / 2;
        const centerY = this.displayHeight / 2;
        const particleCount = 75; // Massive explosion

        // Dramatic explosion color palette
        const explosionColors = [
            '#ffffff', '#ffffff', '#ffffff', // Bright white flash
            '#ffff00', '#ffff00', // Bright yellow
            '#ff9900', '#ff6600', '#ff3300', // Orange to red gradient
            '#ff0000', '#cc0000', '#990000'  // Deep reds
        ];

        // Create waves of particles for layered effect
        for (let wave = 0; wave < 3; wave++) {
            setTimeout(() => {
                for (let i = 0; i < particleCount / 3; i++) {
                    const color = explosionColors[Math.floor(Math.random() * explosionColors.length)];
                    const particle = new ExplosionParticle(centerX, centerY, color);
                    this.explosionParticles.push(particle);
                }
            }, wave * 100); // Stagger waves by 100ms
        }

        // Screen flash effect
        this.screenFlash = 1.0;

        // Play dramatic explosion sound
        this.playDramaticExplosion();

        console.log(`🌟 Created dramatic screen explosion with ${particleCount} particles`);
    }

    /**
     * Update all particles
     */
    updateParticles(deltaTime) {
        // Update and filter out dead particles
        this.particles = this.particles.filter(particle => {
            return particle.update(deltaTime);
        });

        // Update explosion particles
        this.explosionParticles = this.explosionParticles.filter(particle => {
            return particle.update(deltaTime);
        });

        // Update screen flash effect
        if (this.screenFlash > 0) {
            this.screenFlash -= deltaTime / 1000 * 3; // Fade over ~0.33 seconds
            this.screenFlash = Math.max(0, this.screenFlash);
        }
    }

    /**
     * Set input feedback
     */
    setInputFeedback(type, message, duration = 500) {
        this.inputFeedback = {
            type: type,
            message: message,
            displayTime: performance.now() + duration
        };
    }

    /**
     * Clear input feedback
     */
    clearInputFeedback() {
        this.inputFeedback = {
            type: 'none',
            message: '',
            displayTime: 0
        };
    }

    /**
     * Update input feedback
     */
    updateInputFeedback(currentTime) {
        if (this.inputFeedback.displayTime > 0 && currentTime > this.inputFeedback.displayTime) {
            this.clearInputFeedback();
        }
    }

    /**
     * Update ship targeting and rotation
     */
    updateShipTargeting() {
        if (!this.ship) {
            console.log('No ship available for targeting');
            return;
        }

        if (!this.targetedAsteroid) {
            console.log('No targeted asteroid for ship rotation');
            return;
        }

        // Calculate angle from ship to target
        const dx = this.targetedAsteroid.x - this.ship.x;
        const dy = this.targetedAsteroid.y - this.ship.y;
        const targetAngle = Math.atan2(dy, dx) * 180 / Math.PI;

        // Debug logging
        console.log(`🎯 Targeting asteroid "${this.targetedAsteroid.text}" at (${this.targetedAsteroid.x.toFixed(0)}, ${this.targetedAsteroid.y.toFixed(0)})`);
        console.log(`🚀 Ship at (${this.ship.x.toFixed(0)}, ${this.ship.y.toFixed(0)}), target angle: ${targetAngle.toFixed(1)}°`);
        console.log(`⬆️ Current ship rotation: ${(this.ship.rotation * 180 / Math.PI).toFixed(1)}°, target: ${this.ship.targetRotation ? (this.ship.targetRotation * 180 / Math.PI).toFixed(1) : 'none'}°`);

        // Set ship to rotate toward target
        this.ship.setTargetRotation(targetAngle);
        console.log(`✅ Set ship target rotation to ${targetAngle.toFixed(1)}°`);

        // Check if ship is close enough to target rotation and asteroid is marked for destruction
        const currentAngle = this.ship.rotation * 180 / Math.PI;
        const angleDiff = Math.abs(targetAngle - currentAngle);
        const normalizedAngleDiff = Math.min(angleDiff, 360 - angleDiff); // Handle wrap-around

        if (this.targetedAsteroid.markedForDestruction && normalizedAngleDiff < 10) {
            // Ship is close enough to target - fire projectile
            console.log(`🎯 Ship aligned with target (${normalizedAngleDiff.toFixed(1)}° diff) - firing projectile!`);
            this.fireProjectile(this.targetedAsteroid);

            // Clear the input buffer and target after firing
            this.clearInputBuffer();
            this.targetedAsteroid.markedForDestruction = false;
            this.clearTarget();
        }
    }

    /**
     * Fire a projectile from ship toward target asteroid
     */
    fireProjectile(targetAsteroid) {
        if (!this.ship || !targetAsteroid) {
            console.log('Cannot fire: missing ship or target');
            return;
        }

        // Calculate firing position (from ship nose)
        const shipAngle = this.ship.rotation;
        const shipNoseDistance = this.ship.size * 0.8; // Distance from center to nose
        const fireX = this.ship.x + Math.cos(shipAngle) * shipNoseDistance;
        const fireY = this.ship.y + Math.sin(shipAngle) * shipNoseDistance;

        // Create projectile targeting the asteroid
        const projectile = new Projectile(fireX, fireY, targetAsteroid.x, targetAsteroid.y);

        // Store reference to target asteroid for collision detection
        projectile.targetAsteroid = targetAsteroid;

        this.projectiles.push(projectile);
        console.log(`💥 Fired projectile toward "${targetAsteroid.text}" - ${this.projectiles.length} projectiles active`);

        // Play laser sound effect
        this.playLaserSound();
    }

    /**
     * Update all projectiles
     */
    updateProjectiles(deltaTime) {
        // Update and filter out expired projectiles
        this.projectiles = this.projectiles.filter(projectile => {
            const stillAlive = projectile.update(deltaTime);

            // Remove projectile if it's expired or off-screen
            if (!stillAlive) {
                console.log('🗑️ Projectile expired/off-screen');
                return false;
            }

            // Check for collisions with asteroids
            return this.checkProjectileCollisions(projectile);
        });
    }

    /**
     * Check if projectile collides with any asteroids
     */
    checkProjectileCollisions(projectile) {
        for (let i = 0; i < this.asteroids.length; i++) {
            const asteroid = this.asteroids[i];

            if (this.isColliding(projectile, asteroid)) {
                console.log(`💥 Projectile hit asteroid "${asteroid.text}"!`);

                // Remove the asteroid
                this.handleAsteroidDestruction(asteroid);

                // Remove the projectile (return false to filter it out)
                return false;
            }
        }

        // No collision, keep the projectile
        return true;
    }

    /**
     * Check collision between two objects with circular bounds
     */
    isColliding(obj1, obj2) {
        const dx = obj1.x - obj2.x;
        const dy = obj1.y - obj2.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // Use radius-based collision (simpler and more reliable for circular objects)
        const obj1Radius = obj1.size || obj1.radius || 5;
        const obj2Radius = obj2.size || obj2.radius || 40;

        const collisionDistance = obj1Radius + obj2Radius;
        const isColliding = distance < collisionDistance;

        // Debug collision detection
        if (isColliding) {
            console.log(`🎯 Collision detected! Distance: ${distance.toFixed(1)}, Required: ${collisionDistance.toFixed(1)}`);
        }

        return isColliding;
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

        // Only update game logic when playing
        if (this.gameRunning && this.gameState === GameState.PLAYING) {
            this.update(deltaTime);
            this.updateAsteroidSpawning(currentTime);
            // Update input feedback only during gameplay
            this.updateInputFeedback(currentTime);
        }

        // Update explosion state and transition to game over
        if (this.gameState === GameState.EXPLODING) {
            this.updateParticles(deltaTime); // Keep explosion particles updating

            // Check if explosion duration has elapsed
            const explosionElapsed = currentTime - this.explosionStartTime;
            if (explosionElapsed >= this.explosionDuration) {
                this.gameState = GameState.GAME_OVER;
                console.log('Explosion complete - transitioning to game over screen');
            }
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
        // Update ship rotation and targeting
        if (this.ship) {
            this.updateShipTargeting();
            this.ship.update(deltaTime);
        }

        // Update asteroids
        this.updateAsteroids(deltaTime);

        // Update projectiles
        this.updateProjectiles(deltaTime);

        // Update particles
        this.updateParticles(deltaTime);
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
        switch (this.gameState) {
            case GameState.START_SCREEN:
                this.renderStartScreen();
                break;
            case GameState.DIFFICULTY_SELECT:
                this.renderDifficultySelect();
                break;
            case GameState.PLAYING:
                this.renderGameplay();
                break;
            case GameState.PAUSED:
                this.renderGameplay();
                this.renderPauseOverlay();
                break;
            case GameState.EXPLODING:
                this.renderExplosion();
                break;
            case GameState.GAME_OVER:
                this.renderGameplay();
                this.renderGameOverScreen();
                break;
            default:
                this.renderGameplay();
        }

        // Draw FPS counter if enabled
        if (this.showFPS) {
            this.drawFPS();
        }
    }

    /**
     * Render the start screen
     */
    renderStartScreen() {
        // Draw stars background
        this.drawStars();

        // Main title
        this.ctx.save();
        this.ctx.font = 'bold 48px Arial';
        this.ctx.fillStyle = '#00ffff';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(
            'ASTERWORDS',
            this.displayWidth / 2,
            this.displayHeight / 2 - 120
        );

        // Subtitle
        this.ctx.font = '24px Arial';
        this.ctx.fillStyle = '#ffff00';
        this.ctx.fillText(
            'Learn to Type by Destroying Asteroids!',
            this.displayWidth / 2,
            this.displayHeight / 2 - 80
        );

        // Instructions
        this.ctx.font = '18px Arial';
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fillText(
            'Type the letters on asteroids to destroy them',
            this.displayWidth / 2,
            this.displayHeight / 2 - 20
        );
        this.ctx.fillText(
            'Prevent asteroids from reaching the center!',
            this.displayWidth / 2,
            this.displayHeight / 2 + 10
        );

        // Start instructions
        this.ctx.font = 'bold 24px Arial';
        this.ctx.fillStyle = '#00ff00';
        this.ctx.fillText(
            'Press SPACEBAR or CLICK to Start!',
            this.displayWidth / 2,
            this.displayHeight / 2 + 70
        );

        this.ctx.restore();
    }

    /**
     * Render the difficulty selection screen
     */
    renderDifficultySelect() {
        // Draw stars background
        this.drawStars();

        // Main title
        this.ctx.save();
        this.ctx.font = 'bold 48px Arial';
        this.ctx.fillStyle = '#00ffff';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(
            'SELECT DIFFICULTY',
            this.displayWidth / 2,
            this.displayHeight / 2 - 200
        );

        // Instructions
        this.ctx.font = '20px Arial';
        this.ctx.fillStyle = '#ffff00';
        this.ctx.fillText(
            'Choose your space rank and text complexity',
            this.displayWidth / 2,
            this.displayHeight / 2 - 160
        );

        // Difficulty options
        const startY = this.displayHeight / 2 - 120;
        const spacing = 70;

        for (let i = 1; i <= 5; i++) {
            const difficulty = this.difficultyLevels[i];
            const y = startY + (i - 1) * spacing;

            // Number and rank name
            this.ctx.font = 'bold 24px Arial';
            this.ctx.fillStyle = '#ffffff';
            this.ctx.fillText(
                `${i}. ${difficulty.name}`,
                this.displayWidth / 2,
                y
            );

            // Description underneath
            this.ctx.font = '16px Arial';
            this.ctx.fillStyle = '#aaaaaa';
            this.ctx.fillText(
                difficulty.description,
                this.displayWidth / 2,
                y + 22
            );
        }

        // Instructions at bottom
        this.ctx.font = 'bold 20px Arial';
        this.ctx.fillStyle = '#00ff00';
        this.ctx.fillText(
            'Press 1-5 to select difficulty',
            this.displayWidth / 2,
            this.displayHeight / 2 + 200
        );

        this.ctx.font = '16px Arial';
        this.ctx.fillStyle = '#ff6666';
        this.ctx.fillText(
            'Press ESC to go back',
            this.displayWidth / 2,
            this.displayHeight / 2 + 230
        );

        this.ctx.restore();
    }

    /**
     * Render the main gameplay
     */
    renderGameplay() {
        // Draw stars background
        this.drawStars();

        // Draw asteroids
        this.asteroids.forEach(asteroid => {
            asteroid.draw(this.ctx);
            asteroid.drawText(this.ctx);

            // Draw targeting indicators
            this.drawTargetingIndicators(asteroid);

            // Draw collision bounds if enabled
            if (this.showCollisionBounds) {
                asteroid.drawCollisionBounds(this.ctx);
            }
        });

        // Draw projectiles
        this.projectiles.forEach(projectile => {
            projectile.draw(this.ctx);

            // Draw collision bounds if enabled
            if (this.showCollisionBounds) {
                const bounds = projectile.getCollisionBounds();
                this.ctx.strokeStyle = '#ff00ff';
                this.ctx.lineWidth = 1;
                this.ctx.strokeRect(bounds.x, bounds.y, bounds.width, bounds.height);
            }
        });

        // Draw particles (explosion effects)
        this.particles.forEach(particle => {
            particle.draw(this.ctx);
        });

        // Draw ship
        if (this.ship) {
            this.ship.draw(this.ctx);

            // Draw collision bounds if enabled
            if (this.showCollisionBounds) {
                this.ship.drawCollisionBounds(this.ctx);
            }
        }

        // Show input buffer
        this.drawInputDisplay();

        // Show input feedback
        this.drawInputFeedback();

        // Draw score display (always visible)
        this.drawScoreDisplay();

        // Draw level indicator (always visible)
        this.drawLevelDisplay();

        // Draw lives display (always visible)
        this.drawLivesDisplay();
    }

    /**
     * Render pause overlay
     */
    renderPauseOverlay() {
        // Semi-transparent overlay
        this.ctx.save();
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(0, 0, this.displayWidth, this.displayHeight);

        // Pause text
        this.ctx.font = 'bold 48px Arial';
        this.ctx.fillStyle = '#ffff00';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(
            '⏸️ PAUSED',
            this.displayWidth / 2,
            this.displayHeight / 2 - 40
        );

        // Instructions
        this.ctx.font = '24px Arial';
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fillText(
            'Press ESC or SPACEBAR to Resume',
            this.displayWidth / 2,
            this.displayHeight / 2 + 10
        );

        // Friendly reminder
        this.ctx.font = '18px Arial';
        this.ctx.fillStyle = '#aaaaaa';
        this.ctx.fillText(
            'Take your time! The asteroids will wait for you.',
            this.displayWidth / 2,
            this.displayHeight / 2 + 50
        );

        this.ctx.restore();
    }

    /**
     * Render dramatic explosion screen
     */
    renderExplosion() {
        // Clear to black
        this.ctx.fillStyle = '#000000';
        this.ctx.fillRect(0, 0, this.displayWidth, this.displayHeight);

        // Screen flash effect
        if (this.screenFlash > 0) {
            this.ctx.save();
            this.ctx.globalAlpha = this.screenFlash * 0.8; // Max 80% opacity
            this.ctx.fillStyle = '#ffffff';
            this.ctx.fillRect(0, 0, this.displayWidth, this.displayHeight);
            this.ctx.restore();
        }

        // Draw explosion particles
        this.explosionParticles.forEach(particle => {
            particle.draw(this.ctx);
        });

        // Optional: Draw any remaining game objects for context
        // (but they'll be obscured by the explosion)
        this.asteroids.forEach(asteroid => {
            asteroid.draw(this.ctx);
        });

        this.projectiles.forEach(projectile => {
            projectile.draw(this.ctx);
        });

        // Draw ship being overwhelmed
        if (this.ship) {
            this.ship.draw(this.ctx);
        }
    }

    /**
     * Render game over screen
     */
    renderGameOverScreen() {
        // Semi-transparent overlay
        this.ctx.save();
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        this.ctx.fillRect(0, 0, this.displayWidth, this.displayHeight);

        // Encouraging title instead of harsh "GAME OVER"
        this.ctx.font = 'bold 48px Arial';
        this.ctx.fillStyle = '#ffaa00';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(
            'Great Job!',
            this.displayWidth / 2,
            this.displayHeight / 2 - 80
        );

        // Encouraging subtitle
        this.ctx.font = '20px Arial';
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fillText(
            'You\'re getting better at typing!',
            this.displayWidth / 2,
            this.displayHeight / 2 - 40
        );

        // Final score
        this.ctx.font = '24px Arial';
        this.ctx.fillStyle = '#00ffff';
        this.ctx.fillText(
            `Final Score: ${this.score}`,
            this.displayWidth / 2,
            this.displayHeight / 2 - 5
        );
        this.ctx.fillText(
            `Progression Level: ${this.currentLevel}`,
            this.displayWidth / 2,
            this.displayHeight / 2 + 25
        );

        // Show selected difficulty
        const selectedDifficulty = this.difficultyLevels[this.selectedDifficulty];
        const difficultyName = selectedDifficulty ? selectedDifficulty.name : 'CADET';
        this.ctx.fillText(
            `Difficulty Rank: ${difficultyName}`,
            this.displayWidth / 2,
            this.displayHeight / 2 + 55
        );

        // Calculate and show accuracy if available
        const accuracy = this.getAccuracy();
        if (accuracy >= 0) {
            this.ctx.font = '18px Arial';
            this.ctx.fillStyle = '#90ee90';
            this.ctx.fillText(
                `Typing Accuracy: ${accuracy}%`,
                this.displayWidth / 2,
                this.displayHeight / 2 + 80
            );
        }

        // Check if this was a new high score
        if (this.isNewHighScore) {
            this.ctx.font = 'bold 20px Arial';
            this.ctx.fillStyle = '#ffd700';
            this.ctx.fillText(
                '🏆 NEW HIGH SCORE! 🏆',
                this.displayWidth / 2,
                this.displayHeight / 2 + 110
            );
        }

        // Show high scores if available
        if (this.highScores.length > 0) {
            this.drawHighScoresList();
        }

        // Restart instructions
        this.ctx.font = 'bold 20px Arial';
        this.ctx.fillStyle = '#00ff00';
        const restartY = this.highScores.length > 0 ? this.displayHeight - 30 : this.displayHeight / 2 + 120;
        this.ctx.fillText(
            'Press SPACEBAR or CLICK to Play Again!',
            this.displayWidth / 2,
            restartY
        );

        this.ctx.restore();
    }

    /**
     * Draw high scores list on game over screen
     */
    drawHighScoresList() {
        this.ctx.save();

        // Position high scores list on the right side
        const startX = this.displayWidth * 0.7;
        const startY = this.displayHeight / 2 - 60;
        const lineHeight = 27;

        // Header
        this.ctx.font = 'bold 18px Arial';
        this.ctx.fillStyle = '#ffff00';
        this.ctx.textAlign = 'left';
        this.ctx.fillText('HIGH SCORES', startX, startY);

        // Display top 5 scores to save space
        const displayCount = Math.min(5, this.highScores.length);
        for (let i = 0; i < displayCount; i++) {
            const score = this.highScores[i];
            const y = startY + (i + 1) * lineHeight;

            // Rank number
            this.ctx.font = '14px Arial';
            this.ctx.fillStyle = '#ffffff';
            this.ctx.fillText(`${i + 1}.`, startX, y);

            // Score
            this.ctx.fillStyle = '#00ffff';
            this.ctx.fillText(`${score.score}`, startX + 25, y);

            // Level and accuracy
            this.ctx.fillStyle = '#aaaaaa';
            this.ctx.font = '12px Arial';
            this.ctx.fillText(`L${score.level} (${score.accuracy}%)`, startX + 25, y + 12);
        }

        // If current score is a high score, highlight it
        if (this.isNewHighScore) {
            const currentRank = this.highScores.findIndex(s =>
                s.score === this.score &&
                s.level === this.currentLevel &&
                s.accuracy === this.getAccuracy()
            );

            if (currentRank >= 0 && currentRank < displayCount) {
                const highlightY = startY + (currentRank + 1) * lineHeight;
                this.ctx.strokeStyle = '#ffd700';
                this.ctx.lineWidth = 2;
                this.ctx.strokeRect(startX - 5, highlightY - 8, 110, 27);
            }
        }

        this.ctx.restore();
    }

    /**
     * Draw level indicator in top-center of screen
     */
    drawLevelDisplay() {
        this.ctx.save();

        // Position in top-center with padding
        const padding = 20;
        const centerX = this.displayWidth / 2;
        const y = padding;

        // Get selected difficulty info
        const selectedDifficulty = this.difficultyLevels[this.selectedDifficulty];
        const difficultyText = selectedDifficulty ? selectedDifficulty.name : 'CADET';

        // Background styling for better readability
        const backgroundWidth = 200;
        const backgroundHeight = 85;
        const backgroundX = centerX - backgroundWidth / 2;

        // Draw semi-transparent background with space theme
        this.ctx.fillStyle = 'rgba(0, 20, 50, 0.9)'; // Dark blue-black with transparency
        this.ctx.fillRect(backgroundX, y - 5, backgroundWidth, backgroundHeight);

        // Draw border with animated glow effect
        const glowIntensity = Math.sin(Date.now() * 0.002) * 0.3 + 0.7; // Pulsing glow
        this.ctx.strokeStyle = `rgba(0, 170, 255, ${glowIntensity})`; // Cyan border with varying opacity
        this.ctx.lineWidth = 2;
        this.ctx.shadowColor = '#00aaff';
        this.ctx.shadowBlur = 8 * glowIntensity;
        this.ctx.strokeRect(backgroundX, y - 5, backgroundWidth, backgroundHeight);

        // Reset shadow for text
        this.ctx.shadowBlur = 0;

        // Draw "LEVEL" label
        this.ctx.font = 'bold 16px Arial';
        this.ctx.fillStyle = '#ffffff'; // White text
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'top';
        this.ctx.fillText('LEVEL', centerX, y);

        // Draw level number with larger font and glow
        this.ctx.font = 'bold 28px Arial';
        this.ctx.fillStyle = '#00ffff'; // Bright cyan for level number
        this.ctx.shadowColor = '#00ffff';
        this.ctx.shadowBlur = 4;
        this.ctx.fillText(this.currentLevel.toString(), centerX, y + 20);

        // Draw difficulty rank
        this.ctx.font = 'bold 12px Arial';
        this.ctx.fillStyle = '#ffaa00'; // Orange for difficulty
        this.ctx.shadowColor = '#ffaa00';
        this.ctx.shadowBlur = 2;
        this.ctx.fillText(`RANK: ${difficultyText}`, centerX, y + 52);

        // Draw progression level
        this.ctx.font = 'bold 10px Arial';
        this.ctx.fillStyle = '#88ddff'; // Light blue for progression
        this.ctx.shadowColor = '#88ddff';
        this.ctx.shadowBlur = 2;
        this.ctx.fillText(`PROGRESSION: ${this.currentLevel}`, centerX, y + 67);

        this.ctx.restore();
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

        // Ship rotation info
        if (this.ship) {
            this.ctx.fillStyle = '#ffaa00';
            this.ctx.fillText(`Ship Angle: ${this.ship.getRotationDegrees().toFixed(1)}°`, 10, 125);
            this.ctx.fillText(`Target: ${this.ship.getTargetRotationDegrees().toFixed(1)}°`, 10, 145);
            this.ctx.fillText(`Rotating: ${this.ship.isRotating() ? 'Yes' : 'No'}`, 10, 165);
            this.ctx.fillText(`Speed: ${this.ship.rotationSpeed.toFixed(1)} rad/s`, 10, 185);
        }

        // Game objects info
        this.ctx.fillStyle = '#00ffaa';
        this.ctx.fillText(`Asteroids: ${this.asteroids.length}`, 10, 205);
        this.ctx.fillText(`Projectiles: ${this.projectiles.length}`, 10, 225);
        this.ctx.fillText(`Particles: ${this.particles.length}`, 10, 245);
        this.ctx.fillText(`Spawning: ${this.spawningEnabled ? 'ON' : 'OFF'}`, 10, 265);
        this.ctx.fillText(`Spawn Rate: ${this.spawnRate}ms`, 10, 285);
        this.ctx.fillText(`Asteroid Speed: ${this.asteroidSpeed}px/s`, 10, 305);

        // Score info
        this.ctx.fillStyle = '#ffff00';
        this.ctx.fillText(`Score: ${this.score}`, 10, 325);
        this.ctx.fillText(`Accuracy: ${this.getAccuracy()}%`, 10, 345);
        this.ctx.fillText(`Hits: ${this.correctStrikes} | Missed: ${this.missedAsteroids}`, 10, 365);

        // Level info
        this.ctx.fillStyle = '#00ddff';
        this.ctx.fillText(`Level: ${this.currentLevel}`, 10, 385);
        this.ctx.fillText(`Next Level: ${this.lastLevelUpScore + this.pointsPerLevel} pts`, 10, 405);
        this.ctx.fillText(`Progress: ${this.score - this.lastLevelUpScore}/${this.pointsPerLevel}`, 10, 425);

        // Input info
        this.ctx.fillStyle = '#ff00ff';
        this.ctx.fillText(`Input Buffer: "${this.inputBuffer}"`, 10, 445);
        this.ctx.fillText(`Feedback: ${this.inputFeedback.type}`, 10, 465);

        // Targeting info
        this.ctx.fillStyle = '#00ffff';
        this.ctx.fillText(`Target: ${this.targetedAsteroid ? this.targetedAsteroid.text : 'None'}`, 10, 485);
        this.ctx.fillText(`Matches: ${this.matchingAsteroids.length}`, 10, 505);

        this.ctx.restore();
    }

    /**
     * Draw score display in top-left corner
     */
    drawScoreDisplay() {
        this.ctx.save();

        // Position in top-left corner with padding
        const padding = 20;
        const x = padding;
        const y = padding;

        // Background styling for better readability
        const backgroundWidth = 160;
        const backgroundHeight = 60;

        // Draw semi-transparent background
        this.ctx.fillStyle = 'rgba(0, 0, 50, 0.8)'; // Dark blue with transparency
        this.ctx.fillRect(x - 10, y - 5, backgroundWidth, backgroundHeight);

        // Draw border with space theme glow effect
        this.ctx.strokeStyle = '#00aaff'; // Cyan border
        this.ctx.lineWidth = 2;
        this.ctx.shadowColor = '#00aaff';
        this.ctx.shadowBlur = 5;
        this.ctx.strokeRect(x - 10, y - 5, backgroundWidth, backgroundHeight);

        // Reset shadow for text
        this.ctx.shadowBlur = 0;

        // Draw "SCORE" label
        this.ctx.font = 'bold 16px Arial';
        this.ctx.fillStyle = '#ffffff'; // White text
        this.ctx.textAlign = 'left';
        this.ctx.textBaseline = 'top';
        this.ctx.fillText('SCORE:', x, y);

        // Draw actual score value with larger font
        this.ctx.font = 'bold 24px Arial';
        this.ctx.fillStyle = '#00ff00'; // Bright green for score value
        this.ctx.fillText(this.score.toString(), x, y + 22);

        // Add subtle glow effect to score number
        this.ctx.shadowColor = '#00ff00';
        this.ctx.shadowBlur = 3;
        this.ctx.fillText(this.score.toString(), x, y + 22);

        this.ctx.restore();
    }

    /**
     * Draw lives display in top-right corner
     */
    drawLivesDisplay() {
        this.ctx.save();

        // Position in top-right corner with padding
        const padding = 20;
        const x = this.displayWidth - padding - 140; // Adjust for width of display
        const y = padding;

        // Background styling for better readability
        const backgroundWidth = 140;
        const backgroundHeight = 60;

        // Draw semi-transparent background
        this.ctx.fillStyle = 'rgba(50, 0, 0, 0.8)'; // Dark red with transparency
        this.ctx.fillRect(x - 10, y - 5, backgroundWidth, backgroundHeight);

        // Draw border with space theme glow effect
        this.ctx.strokeStyle = '#ff4444'; // Red border
        this.ctx.lineWidth = 2;
        this.ctx.shadowColor = '#ff4444';
        this.ctx.shadowBlur = 5;
        this.ctx.strokeRect(x - 10, y - 5, backgroundWidth, backgroundHeight);

        // Reset shadow for text
        this.ctx.shadowBlur = 0;

        // Draw "LIVES" label
        this.ctx.font = 'bold 16px Arial';
        this.ctx.fillStyle = '#ffffff'; // White text
        this.ctx.textAlign = 'left';
        this.ctx.textBaseline = 'top';
        this.ctx.fillText('LIVES:', x, y);

        // Draw lives using heart symbols or ship icons
        this.ctx.font = 'bold 20px Arial';
        this.ctx.fillStyle = '#ff0000'; // Red for hearts
        this.ctx.textAlign = 'left';

        const heartSpacing = 22;
        for (let i = 0; i < this.maxLives; i++) {
            const heartX = x + (i * heartSpacing);
            const heartY = y + 25;

            if (i < this.lives) {
                // Full heart for remaining lives
                this.ctx.fillStyle = '#ff0000';
                this.ctx.shadowColor = '#ff0000';
                this.ctx.shadowBlur = 3;
                this.ctx.fillText('♥', heartX, heartY);
            } else {
                // Empty heart for lost lives
                this.ctx.fillStyle = '#444444';
                this.ctx.shadowBlur = 0;
                this.ctx.fillText('♡', heartX, heartY);
            }
        }

        this.ctx.restore();
    }

    /**
     * Draw input buffer display
     */
    drawInputDisplay() {
        // Draw input buffer at bottom of screen
        this.ctx.save();
        this.ctx.font = '28px Arial Black';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';

        // Draw background rectangle
        const textWidth = Math.max(this.ctx.measureText(this.inputBuffer || 'Type here...').width + 20, 200);
        const boxHeight = 40;
        const boxX = this.displayWidth / 2 - textWidth / 2;
        const boxY = this.displayHeight - 80;

        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        this.ctx.fillRect(boxX, boxY, textWidth, boxHeight);

        this.ctx.strokeStyle = '#ffffff';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(boxX, boxY, textWidth, boxHeight);

        // Draw input text
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fillText(
            this.inputBuffer || 'Type here...',
            this.displayWidth / 2,
            boxY + boxHeight / 2
        );

        // Draw label
        this.ctx.font = '14px Arial';
        this.ctx.fillStyle = '#aaa';
        this.ctx.fillText(
            'Current Input:',
            this.displayWidth / 2,
            boxY - 10
        );

        this.ctx.restore();
    }

    /**
     * Draw input feedback messages
     */
    drawInputFeedback() {
        if (this.inputFeedback.type === 'none' || !this.inputFeedback.message) {
            return;
        }

        this.ctx.save();
        this.ctx.font = '20px Arial Bold';
        this.ctx.textAlign = 'center';

        // Set color based on feedback type
        if (this.inputFeedback.type === 'correct') {
            this.ctx.fillStyle = '#00ff00'; // Green for correct
        } else if (this.inputFeedback.type === 'incorrect') {
            this.ctx.fillStyle = '#ff0000'; // Red for incorrect
        }

        // Draw feedback message
        this.ctx.fillText(
            this.inputFeedback.message,
            this.displayWidth / 2,
            this.displayHeight - 120
        );

        this.ctx.restore();
    }

    /**
     * Draw targeting indicators for asteroids
     */
    drawTargetingIndicators(asteroid) {
        this.ctx.save();

        // Check if this asteroid is the primary target
        const isPrimaryTarget = this.targetedAsteroid === asteroid;

        // Check if this asteroid is a partial match
        const isPartialMatch = this.matchingAsteroids.includes(asteroid);

        if (isPrimaryTarget) {
            // Draw primary target indicator (bright highlight)
            this.ctx.strokeStyle = '#00ff00'; // Bright green
            this.ctx.lineWidth = 4;
            this.ctx.beginPath();
            this.ctx.arc(asteroid.x, asteroid.y, asteroid.size + 8, 0, Math.PI * 2);
            this.ctx.stroke();

            // Draw crosshair on primary target
            this.ctx.strokeStyle = '#ffff00'; // Yellow crosshair
            this.ctx.lineWidth = 2;
            const crossSize = 15;

            this.ctx.beginPath();
            this.ctx.moveTo(asteroid.x - crossSize, asteroid.y);
            this.ctx.lineTo(asteroid.x + crossSize, asteroid.y);
            this.ctx.moveTo(asteroid.x, asteroid.y - crossSize);
            this.ctx.lineTo(asteroid.x, asteroid.y + crossSize);
            this.ctx.stroke();

            // Draw targeting line from ship to asteroid
            if (this.ship) {
                this.ctx.strokeStyle = 'rgba(0, 255, 0, 0.5)';
                this.ctx.lineWidth = 2;
                this.ctx.setLineDash([5, 5]);
                this.ctx.beginPath();
                this.ctx.moveTo(this.ship.x, this.ship.y);
                this.ctx.lineTo(asteroid.x, asteroid.y);
                this.ctx.stroke();
                this.ctx.setLineDash([]);
            }
        } else if (isPartialMatch) {
            // Draw partial match indicator (dimmer highlight)
            this.ctx.strokeStyle = 'rgba(0, 255, 0, 0.4)'; // Dim green
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.arc(asteroid.x, asteroid.y, asteroid.size + 5, 0, Math.PI * 2);
            this.ctx.stroke();
        }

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

    // Start the game loop (shows start screen initially)
    game.start();

    // Make game globally accessible for debugging
    window.game = game;
});