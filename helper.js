// 7 types of pieces
function createPiece(type, c = null) {
    if (type === "T") return [
        [0, c, 0],
        [c, c, c],
        [0, 0, 0],
    ];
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

// create a w*h matrix filled with 0
function createMatrix(w, h) {
    const m = [];
    while (h--) m.push(new Array(w).fill(0));
    return m;
}

// check if overlap occurs
function collide(arena, player) {
    const [player_matrix, player_position] = [player.matrix, player.pos];
    for (let y = 0; y < player_matrix.length; y++) {
        for (let x = 0; x < player_matrix[y].length; x++) {
            if (player_matrix[y][x] !== 0 && (arena[y + player_position.y] && arena[y + player_position.y][x + player_position.x]) !== 0) {
                return true;
            }
        }
    }
    return false;
}

function myrotate(matrix, direction) {
    for (let y = 0; y < matrix.length; y++) {
        for (let x = 0; x < y; x++) {
            [matrix[x][y], matrix[y][x]] = [matrix[y][x], matrix[x][y]];
        }
    }
    if (direction > 0) matrix.forEach(row => row.reverse());
    else matrix.reverse();
}

function playerRotate(direction) {
    const pos = player.pos.x;
    let offset = 1;
    myrotate(player.matrix, direction);

    // avoid collision after rotation
    while (collide(arena, player)) {
        player.pos.x += offset;
        offset = -(offset + (offset > 0 ? 1 : -1));
        if (offset > player.matrix[0].length) {
            myrotate(player.matrix, -direction);
            player.pos.x = pos;
            return;
        }
    }
}