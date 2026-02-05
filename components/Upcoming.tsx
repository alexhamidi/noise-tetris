import React from 'react';
import { TetrominoType, TETROMINOS } from '../utils/tetrisUtils';
import NoiseBlock from './NoiseBlock';

interface UpcomingProps {
    nextPieces: { type: TetrominoType; id: number; pixels: Record<number, boolean[]> }[];
    bgNoise: boolean[][];
    boardHeight: number;
}

const Upcoming: React.FC<UpcomingProps> = ({ nextPieces, bgNoise, boardHeight }) => {
    // To keep the "pixel definition" (noise grain) identical, we MUST use the same block size as the board.
    // The sidebar will now have the same number of rows as the board (boardHeight) and a fixed width of 5 blocks.

    return (
        <div
            className="relative overflow-hidden bg-white shrink-0"
            style={{
                width: 'calc(5 * var(--block-size))',
                height: `calc(${boardHeight} * var(--block-size))`,
            }}
        >
            {/* Background Noise - One block for every cell in the shared height */}
            <div
                className="absolute inset-x-0 bottom-0 grid grid-cols-5"
                style={{
                    gridTemplateRows: `repeat(${boardHeight}, var(--block-size))`,
                    height: `calc(${boardHeight} * var(--block-size))`
                }}
            >
                {/* Fill the entire sidebar height with noise */}
                {Array.from({ length: 5 * boardHeight }).map((_, i) => (
                    <div
                        key={i}
                        className="w-[var(--block-size)] h-[var(--block-size)]"
                    >
                        {bgNoise && bgNoise[i % bgNoise.length] && <NoiseBlock pixels={bgNoise[i % bgNoise.length]} />}
                    </div>
                ))}
            </div>

            {/* Pieces - Positioned using the same block size as the board */}
            <div className="relative z-10 w-full h-full pointer-events-none">
                {nextPieces.map((piece, index) => {
                    const shape = TETROMINOS[piece.type].shape;
                    // Position pieces at fixed block offsets from the top
                    const yBlockOffset = index * 4 + 1;
                    const xBlockOffset = 0.5;

                    return (
                        <div
                            key={piece.id}
                            className="absolute transition-all duration-300 ease-in-out"
                            style={{
                                top: `calc(${yBlockOffset} * var(--block-size))`,
                                left: `calc(${xBlockOffset} * var(--block-size))`,
                                width: 'calc(4 * var(--block-size))',
                                height: 'calc(4 * var(--block-size))'
                            }}
                        >
                            {shape.map((row, y) => (
                                <div key={y} className="flex">
                                    {row.map((cell, x) => (
                                        <div
                                            key={x}
                                            className="w-[var(--block-size)] h-[var(--block-size)]"
                                        >
                                            {cell !== 0 && piece.pixels[cell] && <NoiseBlock pixels={piece.pixels[cell]} />}
                                        </div>
                                    ))}
                                </div>
                            ))}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Upcoming;
