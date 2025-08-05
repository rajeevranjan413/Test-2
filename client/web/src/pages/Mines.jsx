import { useState } from 'react';
import GameBoard from '../components/mines/GameBoard';
import { startMineGame, stopMineGame } from '../services/mines';
import { useAuth } from "../context/AuthContext";


const minePositions = [
    3, 7, 12, 17, 20, 1, 5, 9, 13, 22,
    24, 0, 2, 4, 6, 8, 10, 11, 14, 15,
    16, 18, 19, 21,
];

function Mines() {
    const [gameState, setGameState] = useState('setup');
    const [mineCount, setMineCount] = useState(3);
    const [currentMines, setCurrentMines] = useState([]);
    const [revealedTiles, setRevealedTiles] = useState([]);
    const [MINE_POSITIONS, setMINE_POSITIONS] = useState(minePositions);
    const [bet, setBet] = useState(10);
    const [balance, setBalance] = useState(100);
    const [multiplier, setMultiplier] = useState(1);
    const { user } = useAuth();

    const startGame = () => {
        if (balance < bet) {
            alert('Insufficient balance!');
            return;
        }
        startMineGame(user._id, bet)
            .then(data => {
                const fetchedMultipliers = data.data.multipliers;
                setMINE_POSITIONS(fetchedMultipliers);

                setGameState('playing');
                setRevealedTiles([]);
                setCurrentMines(MINE_POSITIONS.slice(0, mineCount));
                setMultiplier(1);
            }).catch(err => console.error('Failed to start game.'));
    };

    const handleTileClick = (index) => {
        if (revealedTiles.includes(index)) return;

        if (currentMines.includes(index)) {
            setGameState('lost');
            setBalance(balance - bet);
            setRevealedTiles([...revealedTiles, index]);
            stopMineGame(user._id, bet, 0)
        } else {
            const newRevealed = [...revealedTiles, index];
            setRevealedTiles(newRevealed);

            const safeClicks = newRevealed.length;
            const remainingSafe = 25 - mineCount - safeClicks;
            const newMultiplier = +(1 + safeClicks * 0.2).toFixed(2);
            setMultiplier(newMultiplier);
        }
    };

    const handleCashOut = () => {
        const winnings = +(bet * multiplier).toFixed(2);
        setBalance(balance + winnings);
        setGameState('won');

        stopMineGame(user._id, bet, winnings)
    };

    const resetGame = () => {
        setGameState('setup');
        setRevealedTiles([]);
        setCurrentMines([]);
        setMultiplier(1);
    };

    return (
        <div className="min-h-screen bg-[#1a2c38] p-6 text-center">
            <GameBoard
                gameState={gameState}
                revealedTiles={revealedTiles}
                currentMines={currentMines}
                onTileClick={handleTileClick}
            />

            <div className="mb-4 space-y-2 shadow bg-transparent shadow-gray-500 justify-center p-4 text-gray-200 mt-4 flex flex-col">
                <div className='flex flex-col items-start gap-1'>
                    <label className="mr-2 font-medium">Bet Amount</label>
                    <input
                        type="number"
                        min={10}
                        value={bet}
                        onChange={(e) => setBet(parseFloat(e.target.value) || 0)}
                        className="border border-gray-400 px-2 py-1 rounded w-32 bg-[#0f212e]"
                        disabled={gameState !== 'setup'}
                    />
                </div>

                <div className='flex gap-2'>
                    <div className='flex flex-col items-start gap-1'>
                        <label className="mr-2 font-medium">Mines</label>
                        <input
                            type="number"
                            min="1"
                            max="24"
                            className="border px-2 py-1 rounded w-32 border-gray-400 bg-[#0f212e]"
                            value={mineCount}
                            onChange={(e) => setMineCount(Number(e.target.value))}
                            disabled={gameState !== 'setup'}
                        />
                    </div>
                    <div className='flex flex-col items-start gap-1'>
                        <label className="mr-2 font-medium">Gems</label>
                        <span className="border px-2 py-1 rounded w-32 border-gray-400 bg-[#0f212e] text-start">{25 - mineCount}</span>
                    </div>
                </div>

                <div className='flex items-center gap-4 pt-2'>
                    <div className="text-lg font-semibold text-start">
                        Multiplier: <span className='text-red-500'>x{multiplier}</span>
                    </div>


                    {gameState === 'setup' && (
                        <button
                            className="bg-green-500 hover:bg-green-600 w-32 text-white px-4 py-2 rounded"
                            onClick={startGame}
                        >
                            Start Game
                        </button>
                    )}

                    {gameState === 'playing' && (
                        <button
                            className="bg-yellow-500 hover:bg-yellow-600 w-32 text-white px-4 py-2 rounded"
                            onClick={handleCashOut}
                        >
                            Cash Out
                        </button>
                    )}
                </div>

            </div>
            {(gameState === 'lost' || gameState === 'won') && (
                <button
                    className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded mb-4"
                    onClick={resetGame}
                >
                    Play Again
                </button>
            )}
        </div>
    );
}

export default Mines;
