import React from 'react';

interface NoiseBlockProps {
    pixels: boolean[];
}

const NoiseBlock: React.FC<NoiseBlockProps> = React.memo(({ pixels }) => {
    return (
        <div
            className="grid w-full h-full"
            style={{
                gridTemplateColumns: 'repeat(30, 1fr)',
                gridTemplateRows: 'repeat(30, 1fr)',
                imageRendering: 'pixelated'
            }}
        >
            {pixels && pixels.map((isWhite, i) => (
                <div
                    key={i}
                    className={isWhite ? 'bg-white' : 'bg-black'}
                />
            ))}
        </div>
    );
});

export default NoiseBlock;
