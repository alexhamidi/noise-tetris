import { useState, useEffect, useCallback, useRef } from 'react';
import {
    createGrid,
    checkCollision,
    getRandomTetromino,
    TETROMINOS,
    GRID_WIDTH,
    TetrominoType,
    CellData,
} from '../utils/tetrisUtils';

// Truly random noise generator
const generateNoiseSegment = () => {
    const pixels = new Array(900);
    for (let i = 0; i < 900; i++) {
        pixels[i] = Math.random() > 0.5;
    }
    return pixels;
};

// Algorithmic 90deg rotation of a 30x30 boolean pixel array
const rotatePixels = (pixels: boolean[]) => {
    const newPixels = new Array(900);
    for (let y = 0; y < 30; y++) {
        for (let x = 0; x < 30; x++) {
            // Clockwise: (x, y) -> (29-y, x)
            newPixels[x * 30 + (29 - y)] = pixels[y * 30 + x];
        }
    }
    return newPixels;
};

export const useTetris = (boardHeight: number = 20) => {
    const nextId = useRef(0);

    // Generate a permanent background noise field for every cell on the board
    // We update this if the boardHeight changes
    const [bgNoise, setBgNoise] = useState<boolean[][]>([]);

    const getNextPiece = useCallback(() => {
        const type = getRandomTetromino();
        return {
            type,
            id: nextId.current++,
            // Every block gets its own completely unique random noise
            pixels: {
                1: generateNoiseSegment(),
                2: generateNoiseSegment(),
                3: generateNoiseSegment(),
                4: generateNoiseSegment(),
            }
        };
    }, []);

    const [grid, setGrid] = useState<CellData[][]>([]);
    const [activePiece, setActivePiece] = useState<{
        pos: { x: number; y: number };
        tetromino: { shape: number[][]; color: string };
        type: TetrominoType;
        pieceId: number;
        piecePixels: Record<number, boolean[]>;
    } | null>(null);

    const [nextPieces, setNextPieces] = useState<{ type: TetrominoType; id: number; pixels: Record<number, boolean[]> }[]>([]);
    const [isGameOver, setIsGameOver] = useState(false);
    const [dropTime, setDropTime] = useState<number | null>(null);
    const [bounceTrigger, setBounceTrigger] = useState(0);
    const [isSweeping, setIsSweeping] = useState(false);

    // Score tracking
    const [score, setScore] = useState(0);
    const [highScore, setHighScore] = useState(0);

    // Load High Score
    useEffect(() => {
        const saved = localStorage.getItem('tetris-high-score');
        if (saved) setHighScore(parseInt(saved));
    }, []);

    // Save High Score
    useEffect(() => {
        if (score > highScore) {
            setHighScore(score);
            localStorage.setItem('tetris-high-score', score.toString());
        }
    }, [score, highScore]);

    // Initial setup and reset on height change
    useEffect(() => {
        const start = () => {
            // Update Background Noise for the new height
            setBgNoise(Array.from({ length: boardHeight * GRID_WIDTH }, () => generateNoiseSegment()));

            const numUpcoming = Math.floor(boardHeight / 3);
            const initialNext = Array.from({ length: numUpcoming }, () => getNextPiece());
            setNextPieces(initialNext);
            const first = getNextPiece();
            setActivePiece({
                pos: { x: GRID_WIDTH / 2 - 2, y: 0 },
                tetromino: TETROMINOS[first.type],
                type: first.type,
                pieceId: first.id,
                piecePixels: first.pixels
            });
            setGrid(createGrid(GRID_WIDTH, boardHeight));
            setIsGameOver(false);
            setDropTime(1000);
            setScore(0);
        };
        start();
    }, [getNextPiece, boardHeight]);

    const movePlayer = useCallback((dir: number) => {
        if (!isGameOver && !isSweeping && activePiece && !checkCollision(activePiece as any, grid, { x: dir, y: 0 })) {
            setActivePiece((prev) => prev ? ({
                ...prev,
                pos: { x: prev.pos.x + dir, y: prev.pos.y },
            }) : null);
        }
    }, [isGameOver, isSweeping, activePiece, grid]);

    const rotateMatrix = (matrix: number[][]) => {
        return matrix[0].map((_, index) =>
            matrix.map((col) => col[index])
        ).map(row => row.reverse());
    };

    const playerRotate = useCallback(() => {
        if (isGameOver || isSweeping || !activePiece) return;
        const clonedPiece = JSON.parse(JSON.stringify(activePiece));

        // Rotate the shape
        clonedPiece.tetromino.shape = rotateMatrix(clonedPiece.tetromino.shape);

        // Physically rotate the noise pixels for each sub-block
        const newPixels: Record<number, boolean[]> = {};
        Object.entries(clonedPiece.piecePixels).forEach(([key, val]) => {
            newPixels[Number(key)] = rotatePixels(val as boolean[]);
        });
        clonedPiece.piecePixels = newPixels;

        // Wall kick
        let offset = 1;
        while (checkCollision(clonedPiece, grid, { x: 0, y: 0 })) {
            clonedPiece.pos.x += offset;
            offset = -(offset + (offset > 0 ? 1 : -1));
            if (offset > 4) return;
        }
        setActivePiece(clonedPiece);
    }, [isGameOver, isSweeping, activePiece, grid]);

    const sweepRows = (newGrid: CellData[][]) => {
        return newGrid.reduce((ack, row) => {
            if (row.findIndex(cell => cell[0] === 0) === -1) {
                ack.unshift(new Array(newGrid[0].length).fill([0, 'clear', null]) as CellData[]);
                return ack;
            }
            ack.push(row);
            return ack;
        }, [] as CellData[][]);
    };

    const updateGrid = useCallback(() => {
        if (isSweeping || !activePiece) return;

        const newGrid = grid.map(row => [...row]);
        activePiece.tetromino.shape.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value !== 0) {
                    const gridY = y + activePiece.pos.y;
                    const gridX = x + activePiece.pos.x;
                    if (newGrid[gridY] && newGrid[gridY][gridX]) {
                        newGrid[gridY][gridX] = [activePiece.type, 'merged', activePiece.piecePixels[value]];
                    }
                }
            });
        });

        const fullRowIndices: number[] = [];
        newGrid.forEach((row, index) => {
            if (row.findIndex(cell => cell[0] === 0) === -1) {
                fullRowIndices.push(index);
            }
        });

        const finalizeUpdate = (gridToSweep: CellData[][]) => {
            const sweptGrid = sweepRows(gridToSweep);
            setGrid(sweptGrid);

            const nextQ = [...nextPieces];
            const nextPiece = nextQ.shift();
            if (!nextPiece) return;
            nextQ.push(getNextPiece());
            setNextPieces(nextQ);

            const newPiece = {
                pos: { x: GRID_WIDTH / 2 - 2, y: 0 },
                tetromino: TETROMINOS[nextPiece.type],
                type: nextPiece.type,
                pieceId: nextPiece.id,
                piecePixels: nextPiece.pixels
            };

            if (checkCollision(newPiece as any, sweptGrid, { x: 0, y: 0 })) {
                setIsGameOver(true);
                setDropTime(null);
            } else {
                setActivePiece(newPiece);
                setDropTime(1000);
            }
            setBounceTrigger(prev => prev + 1);
            setIsSweeping(false);
        };

        if (fullRowIndices.length > 0) {
            // Calculate score
            const linePoints = [0, 100, 300, 500, 800];
            setScore(prev => prev + linePoints[fullRowIndices.length]);

            const markedGrid = newGrid.map((row, index) =>
                fullRowIndices.includes(index)
                    ? row.map(cell => [cell[0], 'clearing', cell[2]] as CellData)
                    : row
            );
            setGrid(markedGrid);
            setDropTime(null);
            setIsSweeping(true);

            setTimeout(() => {
                finalizeUpdate(newGrid);
            }, 500);
        } else {
            finalizeUpdate(newGrid);
        }
    }, [activePiece, grid, nextPieces, isSweeping, getNextPiece]);

    const drop = useCallback(() => {
        if (isGameOver || isSweeping || !activePiece) return;
        if (!checkCollision(activePiece as any, grid, { x: 0, y: 1 })) {
            setActivePiece((prev) => prev ? ({
                ...prev,
                pos: { x: prev.pos.x, y: prev.pos.y + 1 },
            }) : null);
        } else {
            if (activePiece.pos.y < 1) {
                setIsGameOver(true);
                setDropTime(null);
            }
            updateGrid();
        }
    }, [activePiece, grid, isGameOver, isSweeping, updateGrid]);

    const dropPlayer = useCallback(() => {
        if (isGameOver || isSweeping) return;
        setDropTime(null);
        drop();
    }, [isGameOver, isSweeping, drop]);

    const keyUp = useCallback(({ keyCode }: { keyCode: number }) => {
        if (!isGameOver && keyCode === 40) {
            setDropTime(1000);
        }
    }, [isGameOver]);

    const savedDrop = useRef<() => void>(undefined);
    useEffect(() => { savedDrop.current = drop; }, [drop]);

    useEffect(() => {
        if (dropTime === null) return;
        const tick = () => { if (savedDrop.current) savedDrop.current(); };
        const id = setInterval(tick, dropTime);
        return () => clearInterval(id);
    }, [dropTime]);

    const resetGame = useCallback(() => {
        setBgNoise(Array.from({ length: boardHeight * GRID_WIDTH }, () => generateNoiseSegment()));
        const numUpcoming = Math.floor(boardHeight / 3);
        const initialNext = Array.from({ length: numUpcoming }, () => getNextPiece());
        setNextPieces(initialNext);
        const first = getNextPiece();
        setActivePiece({
            pos: { x: GRID_WIDTH / 2 - 2, y: 0 },
            tetromino: TETROMINOS[first.type],
            type: first.type,
            pieceId: first.id,
            piecePixels: first.pixels
        });
        setGrid(createGrid(GRID_WIDTH, boardHeight));
        setIsGameOver(false);
        setDropTime(1000);
        setScore(0);
    }, [getNextPiece, boardHeight]);

    return {
        grid,
        activePiece,
        nextPieces,
        isGameOver,
        score,
        highScore,
        bounceTrigger,
        isSweeping,
        movePlayer,
        dropPlayer,
        playerRotate,
        keyUp,
        setDropTime,
        resetGame,
        bgNoise
    };
};
