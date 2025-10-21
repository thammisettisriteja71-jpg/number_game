let maxNumber;
let cards = [];
let answers = [];
let currentCard = 0;
let userName = "";

const startBtn = document.getElementById("startBtn");
const yesBtn = document.getElementById("yesBtn");
const noBtn = document.getElementById("noBtn");
const playAgainBtn = document.getElementById("playAgainBtn");

startBtn.onclick = startGame;
yesBtn.onclick = () => handleAnswer(true);
noBtn.onclick = () => handleAnswer(false);
playAgainBtn.onclick = () => location.reload();

function startGame() {
    userName = document.getElementById("userName").value.trim() || "Player";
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
    cards[currentCard].forEach(num => {
        const div = document.createElement("div");
        div.textContent = num;
        div.classList.add("flip");
        setTimeout(() => div.classList.remove("flip"), 100); // flip animation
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
    document.getElementById("resultText").textContent = `🎉 ${userName}, your secret number is ${guessed}!`;

    // Confetti effect
    for (let i = 0; i < 100; i++) {
        const confetti = document.createElement("div");
        confetti.style.position = "absolute";
        confetti.style.width = "10px";
        confetti.style.height = "10px";
        confetti.style.backgroundColor = `hsl(${Math.random()*360}, 100%, 50%)`;
        confetti.style.left = `${Math.random()*window.innerWidth}px`;
        confetti.style.top = `${Math.random()*window.innerHeight}px`;
        confetti.style.opacity = 0.8;
        confetti.style.borderRadius = "50%";
        document.body.appendChild(confetti);
        setTimeout(() => confetti.remove(), 3000);
    }

    // Save result
    fetch("/save_result", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: userName, number: guessed })
    });
}
