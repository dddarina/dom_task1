import dwarfImage from './images/goblin.png';

class DwarfGame {
  constructor() {
    this.boardSize = 4;
    this.totalCells = this.boardSize * this.boardSize;
    this.currentPosition = null;
    this.score = 0;
    this.timeLeft = 60;
    this.gameActive = false;
    this.timer = null;
    this.moveInterval = null;
    this.lastClickTime = 0;
    this.isAnimating = false;

    this.boardElement = document.getElementById('gameBoard');
    this.scoreElement = document.getElementById('score');
    this.timeElement = document.getElementById('time');
    this.startButton = document.getElementById('startBtn');
    this.resetButton = document.getElementById('resetBtn');

    this.validateDOMElements();

    this.dwarfImage = new Image();
    this.dwarfImage.onload = () => {
      this.init();
    };
    this.dwarfImage.onerror = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 100;
      canvas.height = 100;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = 'red';
      ctx.beginPath();
      ctx.arc(50, 50, 40, 0, Math.PI * 2);
      ctx.fill();
      this.dwarfImage.src = canvas.toDataURL();
      this.init();
    };

    this.dwarfImage.src = dwarfImage;
    this.dwarfImage.className = 'dwarf';
    this.dwarfImage.alt = 'Гномик';
  }

  validateDOMElements() {
    const requiredElements = {
      gameBoard: this.boardElement,
      score: this.scoreElement,
      time: this.timeElement,
      startBtn: this.startButton,
      resetBtn: this.resetButton
    };

    for (const [id, element] of Object.entries(requiredElements)) {
      if (!element) {
        console.error(`ERROR: Не найден элемент с id="${id}"`);
      }
    }
  }

  init() {
    this.createBoard();
    this.setupEventListeners();
    this.placeDwarfRandomly();
  }

  createBoard() {
    this.boardElement.innerHTML = '';

    for (let i = 0; i < this.totalCells; i++) {
      const hole = document.createElement('div');
      hole.className = 'hole';
      hole.dataset.index = i;

      const holeInner = document.createElement('div');
      holeInner.className = 'hole-inner';

      const imageContainer = document.createElement('div');
      imageContainer.className = 'image-container';
      holeInner.appendChild(imageContainer);

      hole.appendChild(holeInner);
      this.boardElement.appendChild(hole);
    }
  }

  setupEventListeners() {
    this.boardElement.addEventListener('click', this.handleBoardClick.bind(this));
    this.startButton.addEventListener('click', this.handleStartClick.bind(this));
    this.resetButton.addEventListener('click', this.handleResetClick.bind(this));
  }

  handleBoardClick(e) {
    if (!this.gameActive || this.isAnimating) return;

    const hole = e.target.closest('.hole');
    if (!hole) return;

    const index = parseInt(hole.dataset.index);

    if (index === this.currentPosition) {
      this.handleDwarfHit();
    } else {
      this.handleMissClick(hole);
    }
  }

  handleDwarfHit() {
    if (!this.gameActive || this.isAnimating) return;

    const now = Date.now();
    if (now - this.lastClickTime < 200) {
      return;
    }
    this.lastClickTime = now;

    this.increaseScore();
    this.animateDwarfHit();

    setTimeout(() => {
      if (this.gameActive) {
        this.placeDwarfRandomly();
      }
    }, 300);
  }

  handleMissClick(hole) {
    if (!this.gameActive) return;

    hole.classList.add('miss');
    setTimeout(() => {
      hole.classList.remove('miss');
    }, 300);
  }

  handleStartClick() {
    if (!this.gameActive) {
      this.startGame();
    } else {
      this.pauseGame();
    }
  }

  handleResetClick() {
    this.resetGame();
  }

  getRandomPosition(excludePosition = null) {
    let newPosition;
    let attempts = 0;
    const maxAttempts = 10;

    do {
      newPosition = Math.floor(Math.random() * this.totalCells);
      attempts++;

      if (attempts >= maxAttempts) {
        break;
      }
    } while (newPosition === excludePosition);

    return newPosition;
  }

  placeDwarfRandomly() {
    if (this.isAnimating) {
      return;
    }

    const newPosition = this.getRandomPosition(this.currentPosition);
    this.moveDwarfTo(newPosition);
  }

  moveDwarfTo(position) {
    if (this.isAnimating) {
      return;
    }

    this.isAnimating = true;

    if (this.currentPosition !== null) {
      const oldHole = this.boardElement.children[this.currentPosition];
      const oldContainer = oldHole.querySelector('.image-container');
      if (oldContainer && oldContainer.contains(this.dwarfImage)) {
        this.dwarfImage.style.opacity = '0';
        this.dwarfImage.style.transform = 'scale(0.5)';

        setTimeout(() => {
          oldContainer.removeChild(this.dwarfImage);
          this.addDwarfToNewPosition(position);
        }, 200);
      } else {
        this.addDwarfToNewPosition(position);
      }
    } else {
      this.addDwarfToNewPosition(position);
    }
  }

  addDwarfToNewPosition(position) {
    const newHole = this.boardElement.children[position];
    const container = newHole.querySelector('.image-container');

    if (container && !container.contains(this.dwarfImage)) {
      this.dwarfImage.style.opacity = '0';
      this.dwarfImage.style.transform = 'scale(0.5)';

      container.appendChild(this.dwarfImage);
      this.currentPosition = position;

      setTimeout(() => {
        this.dwarfImage.style.transition = 'all 0.3s ease';
        this.dwarfImage.style.opacity = '1';
        this.dwarfImage.style.transform = 'scale(1)';

        setTimeout(() => {
          this.isAnimating = false;
        }, 300);
      }, 50);
    } else {
      this.isAnimating = false;
    }
  }

  startGame() {
    if (this.gameActive) {
      this.pauseGame();
      return;
    }

    this.gameActive = true;
    this.isAnimating = false;
    this.startButton.innerHTML = '<i class="fas fa-pause"></i> Пауза';
    this.startButton.classList.add('btn-secondary');

    this.timeLeft = 60;
    this.updateTimerDisplay();
    this.timer = setInterval(() => {
      this.timeLeft--;
      this.updateTimerDisplay();

      if (this.timeLeft <= 0) {
        this.endGame();
      }
    }, 1000);

    this.moveInterval = setInterval(() => {
      if (this.gameActive && !this.isAnimating) {
        this.placeDwarfRandomly();
      }
    }, 1500);

    setTimeout(() => {
      this.placeDwarfRandomly();
    }, 100);
  }

  pauseGame() {
    if (!this.gameActive) return;

    this.gameActive = false;
    this.startButton.innerHTML = '<i class="fas fa-play"></i> Продолжить';
    this.startButton.classList.remove('btn-secondary');

    this.clearTimers();
  }

  clearTimers() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }

    if (this.moveInterval) {
      clearInterval(this.moveInterval);
      this.moveInterval = null;
    }
  }

  endGame() {
    this.gameActive = false;
    this.startButton.innerHTML = '<i class="fas fa-play"></i> Начать игру';
    this.startButton.classList.remove('btn-secondary');

    this.clearTimers();

    setTimeout(() => {
      alert(`Игра окончена! Вы набрали ${this.score} очков!`);
    }, 100);
  }

  resetGame() {
    this.clearTimers();
    this.gameActive = false;
    
    this.startButton.innerHTML = '<i class="fas fa-play"></i> Начать игру';
    this.startButton.classList.remove('btn-secondary');
    
    this.score = 0;
    this.timeLeft = 60;
    this.updateScoreDisplay();
    this.updateTimerDisplay();
    if (this.currentPosition !== null) {
      const hole = this.boardElement.children[this.currentPosition];
      const container = hole.querySelector('.image-container');
      if (container && container.contains(this.dwarfImage)) {
        container.removeChild(this.dwarfImage);
      }
    }

    this.currentPosition = null;
    this.isAnimating = false;
    setTimeout(() => {
      this.placeDwarfRandomly();
    }, 100);
  }

  increaseScore() {
    this.score++;
    this.animateScore();
    this.updateScoreDisplay();
  }

  animateDwarfHit() {
    this.dwarfImage.classList.add('hit-animation');
    setTimeout(() => {
      this.dwarfImage.classList.remove('hit-animation');
    }, 300);
  }

  animateScore() {
    this.scoreElement.classList.add('score-animation');
    setTimeout(() => {
      this.scoreElement.classList.remove('score-animation');
    }, 300);
  }

  updateScoreDisplay() {
    this.scoreElement.textContent = this.score;
  }

  updateTimerDisplay() {
    this.timeElement.textContent = this.timeLeft;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new DwarfGame();
});