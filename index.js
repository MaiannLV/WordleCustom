
const board = document.getElementById('game-board');
const message = document.getElementById('message');
const keyboard = document.getElementById('keyboard');

const rows = 6;
const cols = 5;
let currentRow = 0;
let currentCol = 0;
let word = "APPLE"; // Change this to your custom word
let gameOver = false;

// Create tiles
for (let i = 0; i < rows * cols; i++) {
    const tile = document.createElement('div');
    tile.classList.add('tile');
    board.appendChild(tile);
}

// Create keyboard
const keys = "QWERTYUIOPASDFGHJKLZXCVBNM".split('');
keys.forEach(letter => {
    const keyBtn = document.createElement('button');
    keyBtn.textContent = letter;
    keyBtn.classList.add('key');
    keyBtn.addEventListener('click', () => handleKey(letter));
    keyboard.appendChild(keyBtn);
});

// Add Enter and Backspace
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

// Handle keyboard input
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

    // Color feedback
    for (let i = 0; i < cols; i++) {
        const tile = board.children[currentRow * cols + i];
        if (guessArr[i] === wordArr[i]) {
            tile.classList.add('correct');
        } else if (wordArr.includes(guessArr[i])) {
            tile.classList.add('present');
        } else {
            tile.classList.add('absent');
        }
    }

    if (guess === word) {
        message.textContent = "🎉 You got it!";
        gameOver = true;
    } else {
        currentRow++;
        currentCol = 0;
        if (currentRow === rows) {
            message.textContent = `Game Over! The word was ${word}`;
            gameOver = true;
        }
    }
}
