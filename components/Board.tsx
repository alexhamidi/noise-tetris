import React, { useState, useEffect } from 'react';
import { CellData } from '../utils/tetrisUtils';
import NoiseBlock from './NoiseBlock';

interface BoardProps {
    grid: CellData[][];
    activePiece: any;
    bounceTrigger: number;
    isSweeping: boolean;
    bgNoise: boolean[][];
}

const Board: React.FC<BoardProps> = ({ grid, activePiece, bounceTrigger, isSweeping, bgNoise }) => {
    const [isBouncing, setIsBouncing] = useState(false);

    useEffect(() => {
        if (bounceTrigger > 0) {
            setIsBouncing(false);
            const resetTimer = setTimeout(() => {
                setIsBouncing(true);
            }, 10);

            const timer = setTimeout(() => {
                setIsBouncing(false);
            }, 500);

            return () => {
                clearTimeout(resetTimer);
                clearTimeout(timer);
            };
        }
    }, [bounceTrigger]);

    return (
        <div
            className="mt-auto flex items-end justify-center overflow-visible relative bg-white shrink-0"
            style={{
                width: 'calc(10 * var(--block-size))',
                height: `calc(${grid.length} * var(--block-size))`,
            }}
        >
            {/* 1. Stationary Background Layer - Camouflage field */}
            <div
                className="absolute inset-0 grid pointer-events-none"
                style={{
                    gridTemplateRows: `repeat(${grid.length}, var(--block-size))`,
                    gridTemplateColumns: `repeat(10, var(--block-size))`,
                }}
            >
                {/* Ensure bgNoise covers the full height of the current grid */}
                {bgNoise.slice(0, grid.length * 10).map((pixels, i) => (
                    <div key={`bg-${i}`} className="w-[var(--block-size)] h-[var(--block-size)]">
                        <NoiseBlock pixels={pixels} />
                    </div>
                ))}
            </div>

            {/* 2. Bouncing Merged Pieces Layer - Only blocks already on the board */}
            <div
                className="grid overflow-visible relative z-10"
                style={{
                    gridTemplateRows: `repeat(${grid.length}, var(--block-size))`,
                    gridTemplateColumns: `repeat(10, var(--block-size))`,
                    width: 'calc(10 * var(--block-size))',
                    height: `calc(${grid.length} * var(--block-size))`,
                    transform: isBouncing ? 'translateY(4px)' : 'translateY(0)',
                    transition: 'transform 0.5s cubic-bezier(0.18, 0.89, 0.32, 1.28)',
                }}
            >
                {grid.map((row, y) => {
                    const isRowClearing = row.some(cell => cell[1] === 'clearing');
                    return row.map((cell, x) => (
                        <div
                            key={`${y}-${x}`}
                            className={`w-[var(--block-size)] h-[var(--block-size)] relative ${isRowClearing ? 'animate-slide-out-left z-20' : ''}`}
                        >
                            {cell[0] !== 0 && cell[2] && <NoiseBlock pixels={cell[2]} />}
                        </div>
                    ));
                })}
            </div>

            {/* 3. The Active Piece Layer - Stationary during bounce */}
            <div
                className="absolute inset-0 pointer-events-none overflow-visible z-20"
                style={{
                    width: 'calc(10 * var(--block-size))',
                    height: `calc(${grid.length} * var(--block-size))`,
                    visibility: isSweeping ? 'hidden' : 'visible'
                }}
            >
                {activePiece && (
                    <div
                        key={activePiece.pieceId}
                        className="absolute transition-all duration-100 ease-out"
                        style={{
                            left: `calc((${activePiece.pos.x}) * var(--block-size))`,
                            top: `calc(${activePiece.pos.y} * var(--block-size))`,
                        }}
                    >
                        {activePiece.tetromino.shape.map((row: number[], py: number) =>
                            row.map((value: number, px: number) => {
                                if (value === 0) return null;
                                const pixels = activePiece.piecePixels[value];
                                return (
                                    <div
                                        key={`active-${activePiece.pieceId}-${value}`}
                                        className="absolute"
                                        style={{
                                            width: 'var(--block-size)',
                                            height: 'var(--block-size)',
                                            left: `calc(${px} * var(--block-size))`,
                                            top: `calc(${py} * var(--block-size))`
                                        }}
                                    >
                                        {pixels && <NoiseBlock pixels={pixels} />}
                                    </div>
                                );
                            })
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Board;
