let maxNumber;
let cards = [];
let answers = [];
let currentCard = 0;
let playerName = "";

const startBtn = document.getElementById("startBtn");
const yesBtn = document.getElementById("yesBtn");
const noBtn = document.getElementById("noBtn");
const playAgainBtn = document.getElementById("playAgainBtn");

startBtn.onclick = startGame;
yesBtn.onclick = () => handleAnswer(true);
noBtn.onclick = () => handleAnswer(false);
playAgainBtn.onclick = () => location.reload();

function startGame() {
    playerName = document.getElementById("playerName").value.trim();
    if (!playerName) {
        alert("Please enter your name!");
        return;
    }

    maxNumber = parseInt(document.getElementById("maxNumber").value);
    cards = buildCards(maxNumber);

    document.getElementById("start-page").classList.add("hidden");
    document.getElementById("game-page").classList.remove("hidden");
    showCard();
}

function buildCards(max) {
    const bits = Math.ceil(Math.log2(max + 1));
    let cards = Array.from({ length: bits }, () => []);
    for (let n = 1; n <= max; n++) {
        for (let i = 0; i < bits; i++) {
            if ((n >> i) & 1) cards[i].push(n);
        }
    }
    return cards;
}

function showCard() {
    if (currentCard >= cards.length) {
        finishGame();
        return;
    }

    const instruction = document.getElementById("instruction");
    instruction.textContent = `Is your number in this card? (Card ${currentCard + 1})`;

    const container = document.getElementById("cardContainer");
    container.innerHTML = "";

    // Flip animation
    container.classList.remove("flip");
    void container.offsetWidth; // reset animation
    container.classList.add("flip");

    cards[currentCard].forEach(num => {
        const div = document.createElement("div");
        div.textContent = num;
        container.appendChild(div);
    });
}

function handleAnswer(isYes) {
    answers.push(isYes);
    currentCard++;
    showCard();
}

function finishGame() {
    let guessed = 0;
    for (let i = 0; i < answers.length; i++) {
        if (answers[i]) guessed += 1 << i;
    }

    document.getElementById("game-page").classList.add("hidden");
    const resultPage = document.getElementById("result-page");
    resultPage.classList.remove("hidden");
    document.getElementById("resultText").textContent = `🎉 ${playerName}, your number is ${guessed}!`;

    // Confetti effect 🎉
    launchConfetti();

    // Save result to backend
    fetch("/save_result", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: playerName, number: guessed })
    });
}

// Confetti Animation
function launchConfetti() {
    const canvas = document.getElementById("confetti");
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const confettiCount = 150;
    const confetti = [];

    for (let i = 0; i < confettiCount; i++) {
        confetti.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height - canvas.height,
            r: Math.random() * 6 + 2,
            d: Math.random() * confettiCount,
            color: `hsl(${Math.random() * 360}, 70%, 60%)`,
            tilt: Math.random() * 10 - 10
        });
    }

    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        confetti.forEach(p => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2, false);
            ctx.fillStyle = p.color;
            ctx.fill();
        });
        update();
    }

    function update() {
        confetti.forEach(p => {
            p.y += Math.cos(p.d) + 1 + p.r / 2;
            p.x += Math.sin(p.d);
            if (p.y > canvas.height) p.y = -10;
        });
    }

    setInterval(draw, 20);
}
