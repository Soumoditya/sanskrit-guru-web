document.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // 1. VEDIC BELL SYNTHESIZER (Web Audio API)
  // ==========================================
  const playTempleBell = () => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      
      const ctx = new AudioContext();
      const now = ctx.currentTime;
      
      // Harmonics for a rich copper bell gong sound
      const frequencies = [220, 440, 554.37, 660, 880, 1200];
      const gains = [0.6, 0.4, 0.25, 0.2, 0.15, 0.08];
      const decays = [2.2, 1.8, 1.4, 1.1, 0.8, 0.4];

      frequencies.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        
        // Exponential volume decay
        gainNode.gain.setValueAtTime(gains[idx], now);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, now + decays[idx]);
        
        osc.connect(gainNode);
        gainNode.connect(ctx.destination);
        
        osc.start(now);
        osc.stop(now + decays[idx] + 0.1);
      });
    } catch (err) {
      console.warn('Web Audio Context not supported or allowed by user interaction yet.', err);
    }
  };

  const soundBtn = document.getElementById('sound-play-btn');
  if (soundBtn) {
    soundBtn.addEventListener('click', () => {
      playTempleBell();
      soundBtn.classList.add('playing');
      setTimeout(() => soundBtn.classList.remove('playing'), 400);
    });
  }


  // ==========================================
  // 2. STAR SHOWER PARTICLE SYSTEM (Canvas)
  // ==========================================
  const canvas = document.getElementById('star-canvas');
  const canvasContext = canvas.getContext('2d');
  let particles = [];

  const resizeCanvas = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  class StarParticle {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      this.size = Math.random() * 5 + 3;
      this.speedX = (Math.random() - 0.5) * 12;
      this.speedY = (Math.random() - 0.6) * 15 - 5; // Launch upwards
      this.gravity = 0.35;
      this.color = Math.random() > 0.5 ? '#FF7A00' : '#FFB300';
      this.alpha = 1;
      this.decay = Math.random() * 0.015 + 0.008;
    }

    update() {
      this.speedY += this.gravity;
      this.x += this.speedX;
      this.y += this.speedY;
      this.alpha -= this.decay;
    }

    draw() {
      canvasContext.save();
      canvasContext.globalAlpha = Math.max(0, this.alpha);
      canvasContext.fillStyle = this.color;
      canvasContext.shadowBlur = 10;
      canvasContext.shadowColor = this.color;
      
      // Draw standard 4-point glowing star
      canvasContext.beginPath();
      canvasContext.moveTo(this.x, this.y - this.size);
      canvasContext.quadraticCurveTo(this.x, this.y, this.x + this.size, this.y);
      canvasContext.quadraticCurveTo(this.x, this.y, this.x, this.y + this.size);
      canvasContext.quadraticCurveTo(this.x, this.y, this.x - this.size, this.y);
      canvasContext.quadraticCurveTo(this.x, this.y, this.x, this.y - this.size);
      canvasContext.fill();
      canvasContext.restore();
    }
  }

  const triggerStarShower = (originX, originY) => {
    for (let i = 0; i < 60; i++) {
      particles.push(new StarParticle(originX, originY));
    }
  };

  const animateParticles = () => {
    canvasContext.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach((p, idx) => {
      p.update();
      p.draw();
      if (p.alpha <= 0) {
        particles.splice(idx, 1);
      }
    });
    requestAnimationFrame(animateParticles);
  };
  requestAnimationFrame(animateParticles);


  // ==========================================
  // 3. INTERACTIVE SHLOKA BUILDER
  // ==========================================
  const puzzleWords = [
    { text: 'कर्मणि', order: 0 },
    { text: 'एव', order: 1 },
    { text: 'अधिकारस्ते', order: 2 }
  ];

  let selectedIndices = [];
  const wordBankContainer = document.getElementById('word-bank-container');
  const targetDisplay = document.getElementById('shloka-target-display');
  const progressText = document.getElementById('puzzle-progress');
  const resetBtn = document.getElementById('reset-puzzle-btn');

  const initPuzzle = () => {
    wordBankContainer.innerHTML = '';
    targetDisplay.innerHTML = '<span class="placeholder-word">Tap blocks below to build shloka...</span>';
    selectedIndices = [];
    progressText.innerText = `0/${puzzleWords.length} Completed`;

    // Shuffle segments
    const shuffled = [...puzzleWords].sort(() => Math.random() - 0.5);

    shuffled.forEach((word) => {
      const block = document.createElement('div');
      block.className = 'word-block';
      block.innerText = word.text;
      block.dataset.order = word.order;
      block.addEventListener('click', () => handleBlockTap(block, word));
      wordBankContainer.appendChild(block);
    });
  };

  const handleBlockTap = (blockElement, wordData) => {
    if (blockElement.classList.contains('used')) return;

    // Remove placeholder
    const placeholder = targetDisplay.querySelector('.placeholder-word');
    if (placeholder) placeholder.remove();

    // Render word in assembled box
    const assembledBlock = document.createElement('span');
    assembledBlock.className = 'assembled-word';
    assembledBlock.innerText = wordData.text;
    targetDisplay.appendChild(assembledBlock);

    // Disable block in word bank
    blockElement.classList.add('used');
    selectedIndices.push(wordData.order);
    progressText.innerText = `${selectedIndices.length}/${puzzleWords.length} Completed`;

    // Check progress
    if (selectedIndices.length === puzzleWords.length) {
      validateSequence();
    }
  };

  const validateSequence = () => {
    const isCorrect = selectedIndices.every((val, index) => val === index);

    if (isCorrect) {
      // Show success
      const assembledBlocks = targetDisplay.querySelectorAll('.assembled-word');
      assembledBlocks.forEach(b => {
        b.style.backgroundColor = '#1B5E20';
        b.style.borderColor = '#4CAF50';
      });

      // Synthesis celebration sound and stars
      playTempleBell();
      const rect = targetDisplay.getBoundingClientRect();
      const originX = rect.left + rect.width / 2 + window.scrollX;
      const originY = rect.top + rect.height / 2 + window.scrollY;
      triggerStarShower(originX, originY);

      progressText.innerText = '✨ Correct Segment! ✨';
      progressText.style.backgroundColor = 'rgba(76, 175, 80, 0.2)';
      progressText.style.color = '#81C784';
    } else {
      // Flash red on assembled blocks
      const assembledBlocks = targetDisplay.querySelectorAll('.assembled-word');
      assembledBlocks.forEach(b => {
        b.style.backgroundColor = '#B71C1C';
        b.style.borderColor = '#F44336';
      });

      progressText.innerText = '❌ Incorrect. Resetting...';
      progressText.style.backgroundColor = 'rgba(244, 67, 54, 0.2)';
      progressText.style.color = '#E57373';

      setTimeout(() => {
        initPuzzle();
        progressText.style.backgroundColor = '';
        progressText.style.color = '';
      }, 1200);
    }
  };

  resetBtn.addEventListener('click', () => {
    initPuzzle();
    progressText.style.backgroundColor = '';
    progressText.style.color = '';
  });

  // Start puzzle
  initPuzzle();


  // ==========================================
  // 4. STREAK SIMULATOR WIDGET
  // ==========================================
  const flameTrigger = document.getElementById('flame-streak-trigger');
  const streakCounter = document.getElementById('streak-counter-value');
  let hasTriggeredStreak = false;

  if (flameTrigger && streakCounter) {
    flameTrigger.addEventListener('click', () => {
      if (hasTriggeredStreak) {
        // Haptic shake animation
        flameTrigger.style.transform = 'translateX(-5px)';
        setTimeout(() => flameTrigger.style.transform = 'translateX(5px)', 80);
        setTimeout(() => flameTrigger.style.transform = 'translateX(-3px)', 160);
        setTimeout(() => flameTrigger.style.transform = 'translateX(0)', 240);
        return;
      }

      // Increment streak
      hasTriggeredStreak = true;
      let currentVal = parseInt(streakCounter.innerText);
      streakCounter.innerText = currentVal + 1;
      
      // Pulsate animation
      flameTrigger.style.transform = 'scale(1.25)';
      setTimeout(() => {
        flameTrigger.style.transform = 'scale(1)';
      }, 300);

      // Play soft sound tone
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) {
          const ctx = new AudioContext();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          
          osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5 note
          gain.gain.setValueAtTime(0.2, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
          
          osc.start();
          osc.stop(ctx.currentTime + 0.4);
        }
      } catch (e) {}

      // Trigger small star cascade around widget
      const rect = flameTrigger.getBoundingClientRect();
      const originX = rect.left + rect.width / 2 + window.scrollX;
      const originY = rect.top + rect.height / 2 + window.scrollY;
      triggerStarShower(originX, originY);
    });
  }

});
