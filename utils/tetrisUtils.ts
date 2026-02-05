export const GRID_WIDTH = 10;
export const DEFAULT_GRID_HEIGHT = 20;

export type TetrominoType = 'I' | 'J' | 'L' | 'O' | 'S' | 'T' | 'Z';

// CellData now includes: [Type, Status, Pixels]
export type CellData = [TetrominoType | 0, 'clear' | 'merged' | 'active' | 'clearing', boolean[] | null];

export const TETROMINOS: Record<TetrominoType, { shape: number[][]; color: string }> = {
    I: {
        shape: [
            [0, 0, 0, 0],
            [1, 2, 3, 4],
            [0, 0, 0, 0],
            [0, 0, 0, 0],
        ],
        color: 'bg-black',
    },
    J: {
        shape: [
            [1, 0, 0],
            [2, 3, 4],
            [0, 0, 0],
        ],
        color: 'bg-black',
    },
    L: {
        shape: [
            [0, 0, 1],
            [2, 3, 4],
            [0, 0, 0],
        ],
        color: 'bg-black',
    },
    O: {
        shape: [
            [1, 2],
            [3, 4],
        ],
        color: 'bg-black',
    },
    S: {
        shape: [
            [0, 1, 2],
            [3, 4, 0],
            [0, 0, 0],
        ],
        color: 'bg-black',
    },
    T: {
        shape: [
            [0, 1, 0],
            [2, 3, 4],
            [0, 0, 0],
        ],
        color: 'bg-black',
    },
    Z: {
        shape: [
            [1, 2, 0],
            [0, 3, 4],
            [0, 0, 0],
        ],
        color: 'bg-black',
    },
};

export const getRandomTetromino = (): TetrominoType => {
    const keys = Object.keys(TETROMINOS) as TetrominoType[];
    const randKey = keys[Math.floor(Math.random() * keys.length)];
    return randKey;
};

export const createGrid = (width: number = GRID_WIDTH, height: number = DEFAULT_GRID_HEIGHT): CellData[][] =>
    Array.from(Array(height), () => Array(width).fill([0, 'clear', null]));

export const checkCollision = (
    player: { pos: { x: number; y: number }; tetromino: { shape: number[][] } },
    stage: CellData[][],
    { x: moveX, y: moveY }: { x: number; y: number }
) => {
    for (let y = 0; y < player.tetromino.shape.length; y += 1) {
        for (let x = 0; x < player.tetromino.shape[y].length; x += 1) {
            if (player.tetromino.shape[y][x] !== 0) {
                if (
                    !stage[y + player.pos.y + moveY] ||
                    !stage[y + player.pos.y + moveY][x + player.pos.x + moveX] ||
                    stage[y + player.pos.y + moveY][x + player.pos.x + moveX][1] !==
                    'clear'
                ) {
                    return true;
                }
            }
        }
    }
    return false;
};
