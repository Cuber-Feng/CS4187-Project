let gameOver = false;   // 游戏结束标记
let gameStarted = false; // 游戏是否开始

const canvas = document.getElementById("tetris");
const ctx = canvas.getContext("2d");
let paused = false;

// next preview canvas
const nextCanvas = document.getElementById('next');
const nextCtx = nextCanvas.getContext('2d');
nextCtx.scale(20, 20);   // 可以缩放，也可以不用

const colors = [
    null,
    "#BED7DC",  // I
    "#F5D2D2",  // T
    "#F6E96B",  // O
    "#f0a000",  // L
    "#8CA9FF",  // J
    "#D2E3C8",  // S
    "#E78F81",  // Z
];
ctx.scale(20, 20); // 每格20px

// 七种俄罗斯方块
function createPiece(type, c = null) {

    if (type === "T") {
        if (c !== null) {
            return [
                [0, c, 0],
                [c, c, c],
                [0, 0, 0],
            ];
        } else {
            return [
                [0, c, 0],
                [c, c, c],
                [0, 0, 0],
            ];
        }

    }
    if (type === "O") return [
        [c, c],
        [c, c]
    ];
    if (type === "L") return [
        [c, 0, 0],
        [c, c, c],
        [0, 0, 0],
    ];
    if (type === "J") return [
        [0, 0, c],
        [c, c, c],
        [0, 0, 0],
    ];
    if (type === "I") return [
        [0, 0, 0, 0],
        [c, c, c, c],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
    ];
    if (type === "S") return [
        [0, c, c],
        [c, c, 0],
        [0, 0, 0],
    ];
    if (type === "Z") return [
        [c, c, 0],
        [0, c, c],
        [0, 0, 0],
    ];
}

// 游戏主场：12×20
const arena = createMatrix(12, 20);

function createMatrix(w, h) {
    const m = [];
    while (h--) m.push(new Array(w).fill(0));
    return m;
}

function collide(arena, player) {
    const [m, o] = [player.matrix, player.pos];
    for (let y = 0; y < m.length; y++) {
        for (let x = 0; x < m[y].length; x++) {
            if (m[y][x] !== 0 && (arena[y + o.y] && arena[y + o.y][x + o.x]) !== 0) {
                return true;
            }
        }
    }
    return false;
}

function merge(arena, player) {
    player.matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) arena[y + player.pos.y][x + player.pos.x] = value;
        });
    });
}

function rotate(matrix, dir) {
    // 转置
    for (let y = 0; y < matrix.length; y++) {
        for (let x = 0; x < y; x++) {
            [matrix[x][y], matrix[y][x]] = [matrix[y][x], matrix[x][y]];
        }
    }
    // 左旋/右旋
    if (dir > 0) matrix.forEach(row => row.reverse());
    else matrix.reverse();
}

function playerRotate(dir) {
    const pos = player.pos.x;
    let offset = 1;
    rotate(player.matrix, dir);

    // 旋转时避免穿墙
    while (collide(arena, player)) {
        player.pos.x += offset;
        offset = -(offset + (offset > 0 ? 1 : -1));
        if (offset > player.matrix[0].length) {
            rotate(player.matrix, -dir);
            player.pos.x = pos;
            return;
        }
    }
}

function arenaSweep() {
    outer: for (let y = arena.length - 1; y > 0; y--) {
        for (let x = 0; x < arena[y].length; x++) {
            if (arena[y][x] === 0) continue outer;
        }
        const row = arena.splice(y, 1)[0].fill(0);
        score(10); // 每消除一行加10分
        arena.unshift(row);
        y++;
    }
}

function drawMatrix(matrix, offset, ctx) {
    matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                ctx.fillStyle = colors[value];
                ctx.fillRect(x + offset.x, y + offset.y, 1, 1);
            }
        });
    });
}

function drawNextPiece() {
    nextCtx.clearRect(0, 0, canvas.width, canvas.height);
    if (!nextPiece) return;
    drawMatrix(nextPiece, { x: 1, y: 1 }, nextCtx);
}

function draw() {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawMatrix(arena, { x: 0, y: 0 }, ctx);
    drawMatrix(player.matrix, player.pos, ctx);
    drawNextPiece();

    if (gameOver) {
        drawGameOver();
    }
}

let drawedgameOver = 0;
function drawGameOver() {
    // if (drawedgameOver > 1) return;
    console.log("Drawing Game Over Screen");
    ctx.fillStyle = "rgba(0,0,0,0.7)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "white";
    ctx.font = "1px Arial";
    ctx.fillText("GAME OVER", 2, 10);
    // drawedgameOver += 1;
}

let nextPiece = null;

const player = {
    pos: { x: 5, y: 0 },
    matrix: createPiece("T", Math.ceil(Math.random() * 7)),
};

let dropCounter = 0;
let dropInterval = 500; // 每500ms下落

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
    arena[0].forEach(value => {
        if (value !== 0) {
            setGameOver();
            return;
        }
    });

    // 如果 nextPiece 为空，先生成一块
    if (!nextPiece) {
        nextPiece = createPiece(pieces[(pieces.length * Math.random()) | 0], Math.ceil(Math.random() * 7));
    }
    player.matrix = nextPiece;
    nextPiece = null;
    do {
        nextPiece = createPiece(pieces[(pieces.length * Math.random()) | 0], Math.ceil(Math.random() * 7));
    } while (matricesEqual(nextPiece, player.matrix));


    // 位置初始化
    player.pos.y = 0;
    player.pos.x = (arena[0].length / 2 | 0) - (player.matrix[0].length / 2 | 0);

    // 游戏结束判断
    if (collide(arena, player)) {
        setGameOver();
    }
}

let lastTime = 0;
function update(time = 0) {
    if (!gameStarted || gameOver) {
        if (gameOver) drawGameOver();
        return requestAnimationFrame(update); // 未开始不动
    }

    if (paused) {
        draw();
        return requestAnimationFrame(update);
    }

    const delta = time - lastTime;
    lastTime = time;
    dropCounter += delta;

    if (dropCounter > dropInterval && !gameOver) playerDrop();

    draw();
    requestAnimationFrame(update);
}

document.addEventListener("keydown", e => {
    if (gameOver) return; // 游戏结束不响应按键
    if (e.code === "Space") {
        paused = !paused;
    } else if (e.key === "ArrowLeft") {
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
    if (a.length !== b.length) return false; // 行数不同
    for (let i = 0; i < a.length; i++) {
        if (a[i].length !== b[i].length) return false; // 列数不同
        for (let j = 0; j < a[i].length; j++) {
            if (a[i][j] !== b[i][j]) return false; // 元素不同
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

document.getElementById("startBtn").addEventListener("click", () => {
    if (!gameStarted) {
        gameOver = false;
        gameStarted = true;

        // 清空 arena
        arena.forEach(row => row.fill(0));
        document.getElementById("score").innerText = "0";
        resetPlayer();
        draw();
        // drawedgameOver = 0;
    }
});

function setGameOver() {
    console.log("Game Over Triggered");
    gameOver = true;
    gameStarted = false;
    drawGameOver();
}


// resetPlayer();
update();
