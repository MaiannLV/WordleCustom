
const board = document.getElementById('game-board');
const message = document.getElementById('message');
const keyboard = document.getElementById('keyboard');
const dayInfo = document.getElementById('day-info');
const wordList = document.getElementById('word-list');
const popup = document.getElementById('popup');
const popupMessage = document.getElementById('popup-message');
const popupClose = document.getElementById('popup-close');

const rows = 6;
const cols = 5;
let currentRow = 0;
let currentCol = 0;
let gameOver = false;
let keyMap = {}; // Track letter states: 'absent', 'present', 'correct', or null

// Custom words for each day (30 words)
const words = [
    "CUTIE", "HEART", "SHREK", "PADME", "YUMMY", "DREAM", "KISSY", "SWEET", "LOVER", "BOOBS",
    "LAYLA", "STINK", "MUNGO", "WIERD", "SLEEP", "MARRY", "AMAZE", "HAPPY", "SAUCE", "FREAK",
    "RETRO", "KYLIE", "WALLE", "MISSY", "FUNKY", "SMELL", "ADORE", "WALES", "CRUSH", "POOCH"
];

// ✅ Toggle for testing
const testMode = false; // Change to false when ready for real mode

// ===== Daily progression (timezone-safe) starting from 7 Dec 2025 =====

// Use local midnight to avoid UTC parsing quirks
function toLocalMidnight(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

// Prefer numeric date constructor (local time): Dec = 11 (0-based)
const startDate = new Date(2025, 11, 7); // 7 Dec 2025
const today = new Date();

const localStart = toLocalMidnight(startDate);
const localToday = toLocalMidnight(today);

// Compute dayIndex
let dayIndex;
if (testMode) {
  dayIndex = 0; // Always Day 1 for testing
} else {
  const diffDays = Math.floor((localToday - localStart) / (1000 * 60 * 60 * 24));
  dayIndex = diffDays >= 0 ? diffDays % words.length : 0;
}

// (Optional) Lock today’s word via localStorage so refreshes don’t change it
const STORAGE_KEY = 'dailyWordDayIndex';
const todayKey = `${localToday.getFullYear()}-${localToday.getMonth()}-${localToday.getDate()}`;
const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

if (!testMode && saved && saved.dateKey === todayKey) {
  dayIndex = saved.dayIndex;
} else if (!testMode) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ dateKey: todayKey, dayIndex }));
}

let word = words[dayIndex];

// Display day info
dayInfo.textContent = `Today's challenge: Day ${dayIndex + 1}`;

// Show all words in hidden section
words.forEach((w, i) => {
  const li = document.createElement('li');
  li.textContent = `Day ${i + 1}: ${w}`;
  wordList.appendChild(li);
});

// Create tiles
for (let i = 0; i < rows * cols; i++) {
  const tile = document.createElement('div');
  tile.classList.add('tile');
  board.appendChild(tile);
}

// Create keyboard with proper rows
const keyRows = [
  "QWERTYUIOP".split(''),
  "ASDFGHJKL".split(''),
  "ZXCVBNM".split('')
];

keyRows.forEach((row, rowIndex) => {
  row.forEach(letter => {
    const keyBtn = document.createElement('button');
    keyBtn.textContent = letter;
    keyBtn.classList.add('key');
    keyBtn.addEventListener('click', () => handleKey(letter));
    keyboard.appendChild(keyBtn);
  });

  // Add Enter and Backspace on the last row
  if (rowIndex === keyRows.length - 1) {
    const enterBtn = document.createElement('button');
    enterBtn.textContent = "Enter";
    enterBtn.classList.add('key');
    enterBtn.addEventListener('click', () => handleKey('Enter'));
    keyboard.appendChild(enterBtn);

    const backBtn = document.createElement('button');
    backBtn.textContent = "⌫";
    backBtn.classList.add('key');
    backBtn.addEventListener('click', () => handleKey('Backspace'));
    keyboard.appendChild(backBtn);
  }

  // Add row break
  const rowBreak = document.createElement('div');
  rowBreak.classList.add('key-row-break');
  keyboard.appendChild(rowBreak);
});

// Handle physical keyboard input
document.addEventListener('keydown', (e) => {
  handleKey(e.key);
});

function handleKey(key) {
  if (gameOver) return;

  if (/^[a-zA-Z]$/.test(key) && currentCol < cols) {
    board.children[currentRow * cols + currentCol].textContent = key.toUpperCase();
    currentCol++;
  } else if (key === 'Backspace' && currentCol > 0) {
    currentCol--;
    board.children[currentRow * cols + currentCol].textContent = '';
  } else if (key === 'Enter' && currentCol === cols) {
    checkWord();
  }
}

function checkWord() {
  let guess = '';
  for (let i = 0; i < cols; i++) {
    guess += board.children[currentRow * cols + i].textContent;
  }

  if (guess.length !== cols) return;

  const guessArr = guess.split('');
  const wordArr = word.split('');

  // Color feedback with staggered animation
  for (let i = 0; i < cols; i++) {
    const tile = board.children[currentRow * cols + i];
    const letter = guessArr[i];

    setTimeout(() => {
      if (guessArr[i] === wordArr[i]) {
        tile.classList.add('correct');
        updateKeyboardLetter(letter, 'correct');
      } else if (wordArr.includes(guessArr[i])) {
        tile.classList.add('present');
        updateKeyboardLetter(letter, 'present');
      } else {
        tile.classList.add('absent');
        updateKeyboardLetter(letter, 'absent');
      }
    }, i * 100);
  }

  if (guess === word) {
    gameOver = true;
    createConfetti();
    showPopup(`🎉 Wooooo well done, you got it! The word was "${word}"`);
  } else {
    currentRow++;
    currentCol = 0;
    if (currentRow === rows) {
      gameOver = true;
      showPopup(`😔 Sad booooo, good luck tomorrow! The word was "${word}"`);
    }
  }
}

function updateKeyboardLetter(letter, status) {
  // Only update if this letter hasn't been marked as correct yet
  if (keyMap[letter] === 'correct') return;

  // Don't downgrade present to absent
  if (keyMap[letter] === 'present' && status === 'absent') return;

  keyMap[letter] = status;

  // Find and update the button
  const keyBtns = keyboard.querySelectorAll('.key');
  keyBtns.forEach(btn => {
    if (btn.textContent === letter) {
      btn.classList.remove('key-absent', 'key-present', 'key-correct');
      if (status === 'absent') {
        btn.classList.add('key-absent');
      } else if (status === 'present') {
        btn.classList.add('key-present');
      } else if (status === 'correct') {
        btn.classList.add('key-correct');
      }
    }
  });
}

// Popup logic
function showPopup(text) {
  popupMessage.textContent = text;
  popup.classList.add('show');
}

popupClose.addEventListener('click', () => {
  popup.classList.remove('show');
});

// Confetti animation
function createConfetti() {
  const confettiPieces = 50;
  for (let i = 0; i < confettiPieces; i++) {
    const confetti = document.createElement('div');
    confetti.style.position = 'fixed';
    confetti.style.width = '10px';
    confetti.style.height = '10px';
    confetti.style.backgroundColor = ['#6aaa64', '#c9b458', '#667eea', '#764ba2', '#ff6b6b'][Math.floor(Math.random() * 5)];
    confetti.style.borderRadius = '50%';
    confetti.style.pointerEvents = 'none';
    confetti.style.zIndex = '9999';

    const startX = Math.random() * window.innerWidth;
    const startY = -10;
    const endX = startX + (Math.random() - 0.5) * 400;
    const endY = window.innerHeight + 10;

    confetti.style.left = startX + 'px';
    confetti.style.top = startY + 'px';

    document.body.appendChild(confetti);

    const duration = 2000 + Math.random() * 1000;
    const startTime = Date.now();

    function animate() {
      const elapsed = Date.now() - startTime;
      const progress = elapsed / duration;

      if (progress < 1) {
        confetti.style.left = (startX + (endX - startX) * progress) + 'px';
        confetti.style.top = (startY + (endY - startY) * progress) + 'px';
        confetti.style.opacity = 1 - progress;
        requestAnimationFrame(animate);
      } else {
        confetti.remove();
      }
    }

    animate();
  }
}
