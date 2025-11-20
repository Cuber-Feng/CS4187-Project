let gameOver = false;
let gameStarted = false;

const gameCanvas = document.getElementById("tetris");
const gameCanvaContext = gameCanvas.getContext("2d");

// next preview canvas
const nextCanvas = document.getElementById('next');
const nextCanvaContext = nextCanvas.getContext('2d');
nextCanvaContext.scale(20, 20);
gameCanvaContext.scale(20, 20);

let nextPiece = null;
let virtualPiece = null;
const player = {
    pos: { x: 5, y: 0 },
    matrix: createPiece("T", Math.ceil(Math.random() * 7)),
};

const colors = [
    null,
    "#BED7DC",
    "#F5D2D2",
    "#F6E96B",
    "#f0a000",
    "#8CA9FF",
    "#D2E3C8",
    "#E78F81",
];

let startBtn = document.getElementById("startBtn");

// game area：12×20
const arena = createMatrix(12, 20);



function merge(arena, player) {
    player.matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) arena[y + player.pos.y][x + player.pos.x] = value;
        });
    });
}

function arenaSweep() {
    outer: for (let y = arena.length - 1; y > 0; y--) {
        for (let x = 0; x < arena[y].length; x++) {
            if (arena[y][x] === 0) continue outer;
        }
        const row = arena.splice(y, 1)[0].fill(0);
        score(10); // 10 points per line
        arena.unshift(row);
        y++;
    }
}

function drawMatrixOnCanvas(matrix, offset, canva, opacity=1) {
    // draw matrix to context canva
    matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                canva.fillStyle = colors[value] + (opacity < 1 ? Math.floor(opacity * 255).toString(16).padStart(2, '0') : '');
                canva.fillRect(x + offset.x, y + offset.y, 1, 1);
            }
        });
    });
}

function drawNextPiece() {
    nextCanvaContext.clearRect(0, 0, gameCanvas.width, gameCanvas.height);
    if (!nextPiece) return;
    drawMatrixOnCanvas(nextPiece, { x: 1, y: 1 }, nextCanvaContext);
}

function draw() {
    gameCanvaContext.fillStyle = "#000";
    gameCanvaContext.fillRect(0, 0, gameCanvas.width, gameCanvas.height);

    drawMatrixOnCanvas(arena, { x: 0, y: 0 }, gameCanvaContext);
    drawMatrixOnCanvas(player.matrix, player.pos, gameCanvaContext);
    drawNextPiece();
}

function drawGameOver() {
    console.log("Drawing Game Over Screen");
    gameCanvaContext.fillStyle = "rgba(0,0,0,0.7)";
    gameCanvaContext.fillRect(0, 0, gameCanvas.width, gameCanvas.height);

    gameCanvaContext.fillStyle = "white";
    gameCanvaContext.font = "1px Arial";
    gameCanvaContext.fillText("GAME OVER", 2, 10);
}

let dropCounter = 0;
let dropInterval = 500;

function playerDrop(speed = 1) {
    if (gameOver) {
        console.log("Game Over, cannot drop");
        return;
    }
    for (let i = 0; i < speed; i++) {
        player.pos.y += 1;
        if (collide(arena, player)) {
            player.pos.y -= 1;
            merge(arena, player);
            resetPlayer();
            arenaSweep();
        }
    }
    dropCounter = 0;
}

function resetPlayer() {
    const pieces = "ILJOTSZ";

    if (!nextPiece) {
        nextPiece = createPiece(pieces[(pieces.length * Math.random()) | 0], Math.ceil(Math.random() * 7));
    }
    player.matrix = nextPiece;
    nextPiece = null;
    do {
        nextPiece = createPiece(pieces[(pieces.length * Math.random()) | 0], Math.ceil(Math.random() * 7));
    } while (matricesEqual(nextPiece, player.matrix));


    // set player position to top center
    player.pos.y = 0;
    player.pos.x = (arena[0].length / 2 | 0) - (player.matrix[0].length / 2 | 0);



    // check game over
    if (collide(arena, player)) {
        setGameOver();
    }
}

function makeVirtualPiece() {
    virtualPiece = {
        pos: { x: player.pos.x, y: player.pos.y },
        matrix: player.matrix,
    };
    while (!collide(arena, virtualPiece)) {
        virtualPiece.pos.y++;
    }
    virtualPiece.pos.y--;
    drawMatrixOnCanvas(virtualPiece.matrix, virtualPiece.pos, gameCanvaContext, opacity=0.5);
}

let lastTime = 0;
function update(time = 0) {
    if (gameOver) {
        drawGameOver();
        return;
    }
    if (!gameStarted) {
        return;
    }

    const delta = time - lastTime;
    lastTime = time;
    dropCounter += delta;

    if (dropCounter > dropInterval && !gameOver) {
        playerDrop();
    }

    draw();
    makeVirtualPiece();
    requestAnimationFrame(update);
}

document.addEventListener("keydown", e => {
    if (gameOver || !gameStarted) return;
    if (e.key === "ArrowLeft") {
        player.pos.x--;
        if (collide(arena, player)) player.pos.x++;
    } else if (e.key === "ArrowRight") {
        player.pos.x++;
        if (collide(arena, player)) player.pos.x--;
    } else if (e.key === "ArrowDown") {
        playerDrop(3);
    } else if (e.key === "ArrowUp") {
        playerRotate(-1);
    }
});

function matricesEqual(a, b) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
        if (a[i].length !== b[i].length) return false;
        for (let j = 0; j < a[i].length; j++) {
            if ((a[i][j] == 0 && b[i][j] != 0) || (a[i][j] != 0 && b[i][j] == 0))
                return false;// only check zero and non-zero equality
        }
    }
    return true;
}

function score(points) {
    let scoreElement = document.getElementById("score");
    let currentScore = parseInt(scoreElement.innerText);
    currentScore += points;
    scoreElement.innerText = currentScore;
}

startBtn.addEventListener("click", () => {
    startGame();
});

function setGameOver() {
    console.log("Game Over Triggered");
    gameOver = true;
    gameStarted = false;
    startBtn.style.display = "inline-block";
}

function startGame() {
    if (!gameStarted) {
        gameOver = false;
        gameStarted = true;

        // clear arena
        arena.forEach(row => row.fill(0));
        document.getElementById("score").innerText = "0";
        resetPlayer();
        draw();
        update();
        startBtn.style.display = "none";
    }
}