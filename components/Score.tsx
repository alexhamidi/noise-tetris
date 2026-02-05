export default function Score({ type, value }: { type: string; value: number }) {
    return (
        <div className="flex flex-col items-center w-[40px] justify-start bg-black" style={{ fontFamily: '"Comic Sans MS", "Comic Neue", cursive' }}>
            <p className="text-2xl text-center">{type === 'current' ? 'Current' : 'High'}</p>
            <div className="text-8xl font-black text-black leading-tight">
                {value.toLocaleString()}
            </div>
        </div>
    );
}