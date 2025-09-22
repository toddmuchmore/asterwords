# 🚀 Asterwords

**An educational typing game where you destroy asteroids by typing letters and words!**

Perfect for children learning to type, Asterwords combines space-themed action with progressive typing challenges. Choose your difficulty rank from Cadet to Admiral and watch your typing skills improve as you defend Earth from incoming asteroids.

## 🎮 [Play Now!](https://your-game-url.pages.dev)
*Deploy to Cloudflare Pages and add your URL here*

## ✨ Features

### 🎯 **5 Space-Themed Difficulty Levels**
- **🚀 Cadet** - Single letters (A, B, C...)
- **✈️ Pilot** - 2-3 letter words (CAT, DOG, RUN...)
- **🛸 Commander** - 4-5 letter words (JUMP, PLAY, BOOK...)
- **🚁 Captain** - 6-8 letter words (COMPUTER, AMAZING...)
- **🛰️ Admiral** - 9+ letter words (EDUCATION, INCREDIBLE...)

### 📈 **Progressive Challenge System**
- **Text Complexity**: Fixed based on your selected rank
- **Speed Progression**: Asteroids move faster as you advance levels
- **Spawn Rate**: More asteroids appear more frequently
- **Bonus Asteroids**: Extra challenges at higher levels

### 🎵 **Immersive Audio Experience**
- Laser firing sound effects
- Asteroid destruction audio
- Ambient space background music
- Toggle controls (Ctrl+M for effects, Ctrl+B for background)

### 🏆 **Progress Tracking**
- High score persistence (localStorage)
- Typing accuracy tracking
- Level progression system
- Real-time performance feedback

### 📱 **Universal Compatibility**
- Works on desktop, tablet, and mobile
- Responsive design adapts to all screen sizes
- No installation required - runs in any modern browser
- Keyboard and touch support

## 🎮 How to Play

1. **Start the Game**: Press SPACEBAR or click to begin
2. **Choose Difficulty**: Select your space rank (1-5 keys)
3. **Type to Destroy**: Type the letters/words shown on asteroids
4. **Defend Earth**: Prevent asteroids from reaching the center
5. **Level Up**: Higher levels = faster, more challenging gameplay

### 🎯 **Controls**
- **Type**: Any letter key to match asteroid text
- **Pause**: ESC key to pause/resume
- **Audio**: Ctrl+M (effects), Ctrl+B (background music)
- **Debug**: F12 key (for developers)

## 🚀 Quick Start

### Play Locally
```bash
# Clone the repository
git clone https://github.com/your-username/asterwords.git
cd asterwords

# Open in browser (no build required!)
open index.html

# Or serve locally
python3 -m http.server 8000
# Then visit http://localhost:8000
```

### Deploy to Cloudflare Pages
1. Push this repository to GitHub
2. Connect to Cloudflare Pages
3. Leave build settings empty (static site)
4. Deploy! ✨

## 🛠️ Technical Details

### **Technologies Used**
- **HTML5 Canvas** - 60 FPS game rendering
- **Web Audio API** - Synthesized sound effects
- **localStorage** - High score persistence
- **Vanilla JavaScript** - No dependencies or frameworks
- **CSS3** - Responsive design and styling

### **Browser Support**
- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

### **Performance**
- **File Size**: ~90KB total (ultra-lightweight)
- **Memory Usage**: <100MB
- **Load Time**: <3 seconds
- **Frame Rate**: Consistent 60 FPS

## 🎓 Educational Benefits

### **Typing Skills**
- Progressive difficulty from letters to complex words
- Accuracy over speed emphasis
- Real-time feedback and correction
- Natural learning curve

### **Cognitive Development**
- Pattern recognition
- Hand-eye coordination
- Reaction time improvement
- Focus and concentration

### **Classroom Ready**
- No account creation required
- Works on school computers
- Volume controls for classroom environments
- Progress tracking for educators

## 🔧 Development

### **File Structure**
```
asteroids/
├── index.html      # Entry point (1KB)
├── styles.css      # Responsive styling (4KB)
├── game.js         # Core game logic (85KB)
├── CLAUDE.md       # Development documentation
└── README.md       # This file
```

### **Core Architecture**
- **Object-oriented design** with Ship, Asteroid, Projectile classes
- **Game state management** (Start → Difficulty → Playing → Game Over)
- **Event-driven input system** with real-time feedback
- **Progressive difficulty engine** with configurable parameters
- **Particle system** for visual effects

### **Debug Features** (F12)
- FPS counter and performance metrics
- Object counts and spawn rates
- Input buffer and targeting visualization
- Collision bounds display

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Credits

**Developed with Claude Code** - An AI-powered development assistant

**Game Design**: Educational typing game inspired by classic arcade shooters
**Audio**: Web Audio API synthesized effects
**Graphics**: HTML5 Canvas-based rendering

---

### 🌟 **Ready to defend Earth with your typing skills?**

**[🎮 Play Asterwords Now!](https://your-game-url.pages.dev)**

*Deploy to Cloudflare Pages and update the URLs above*