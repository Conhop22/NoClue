import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, RotateCcw } from 'lucide-react';
import ChessBoard from './ChessBoard';
import { Board, Position, createInitialBoard, applyMove, isValidUserMove } from '../utils/chessLogic';
import { ChessLine } from '../lib/supabase';
import { soundManager } from '../utils/sounds';

interface TrainingModeProps {
  line: ChessLine;
  onComplete: () => void;
  onReset: () => void;
}

export default function TrainingMode({ line, onComplete, onReset }: TrainingModeProps) {
  const [board, setBoard] = useState<Board>(createInitialBoard());
  const [moveIndex, setMoveIndex] = useState(0);
  const [selectedSquare, setSelectedSquare] = useState<Position | null>(null);
  const [lastMove, setLastMove] = useState<{ from: Position; to: Position } | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    setBoard(createInitialBoard());
    setMoveIndex(0);
    setSelectedSquare(null);
    setLastMove(null);
    setFeedback(null);
    setIsComplete(false);
  }, [line]);

  useEffect(() => {
    if (moveIndex < line.moves.length && moveIndex % 2 === 0) {
      const timer = setTimeout(() => {
        makeComputerMove();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [moveIndex, line]);

  const makeComputerMove = () => {
    if (moveIndex >= line.moves.length) return;

    const move = line.moves[moveIndex];
    const newBoard = applyMove(board, move, 'w');
    setBoard(newBoard);
    setMoveIndex(moveIndex + 1);
    soundManager.playMove();
  };

  const handleSquareClick = (rank: number, file: number) => {
    if (moveIndex >= line.moves.length) return;
    if (moveIndex % 2 === 0) return;

    const clickedPiece = board[rank][file];

    if (selectedSquare) {
      if (selectedSquare.rank === rank && selectedSquare.file === file) {
        setSelectedSquare(null);
        return;
      }

      const expectedMove = line.moves[moveIndex];
      const isValid = isValidUserMove(board, selectedSquare, { rank, file }, 'b', expectedMove);

      if (isValid) {
        const newBoard = applyMove(board, expectedMove, 'b');
        setBoard(newBoard);
        setLastMove({ from: selectedSquare, to: { rank, file } });
        setSelectedSquare(null);
        setFeedback('correct');

        const isCapture = board[rank][file] !== null;
        if (isCapture) {
          soundManager.playCapture();
        } else {
          soundManager.playMove();
        }
        soundManager.playCorrect();

        setTimeout(() => setFeedback(null), 1000);

        if (moveIndex + 1 >= line.moves.length) {
          setIsComplete(true);
          setTimeout(() => {
            soundManager.playComplete();
          }, 500);
        } else {
          setMoveIndex(moveIndex + 1);
        }
      } else {
        setFeedback('wrong');
        soundManager.playWrong();
        setTimeout(() => setFeedback(null), 1000);
        setSelectedSquare(null);
      }
    } else {
      if (clickedPiece && clickedPiece.color === 'b') {
        setSelectedSquare({ rank, file });
      }
    }
  };

  const handleReset = () => {
    setBoard(createInitialBoard());
    setMoveIndex(0);
    setSelectedSquare(null);
    setLastMove(null);
    setFeedback(null);
    setIsComplete(false);
  };

  const currentMoveNumber = Math.floor(moveIndex / 2) + 1;
  const nextExpectedMove = moveIndex < line.moves.length ? line.moves[moveIndex] : null;

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-4xl">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">{line.name}</h2>
            <p className="text-gray-600">{line.opening_name}</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleReset}
              className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              <RotateCcw size={20} />
              Reset
            </button>
            <button
              onClick={onReset}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Change Line
            </button>
          </div>
        </div>

        <div className="flex items-center gap-4 mb-4">
          <div className="text-lg font-semibold">
            Move {currentMoveNumber} - {moveIndex % 2 === 0 ? "White's turn" : "Your turn (Black)"}
          </div>
          {feedback === 'correct' && (
            <div className="flex items-center gap-2 text-green-600 animate-pulse">
              <CheckCircle size={24} />
              <span className="font-semibold">Correct!</span>
            </div>
          )}
          {feedback === 'wrong' && (
            <div className="flex items-center gap-2 text-red-600 animate-pulse">
              <XCircle size={24} />
              <span className="font-semibold">Wrong move, try again</span>
            </div>
          )}
        </div>

        {isComplete && (
          <div className="mb-4 p-4 bg-green-100 border-2 border-green-500 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <CheckCircle size={32} className="text-green-600" />
                <div>
                  <h3 className="text-xl font-bold text-green-800">Congratulations!</h3>
                  <p className="text-green-700">You've completed this line successfully!</p>
                </div>
              </div>
              <button
                onClick={onComplete}
                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold"
              >
                Next Line
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-8">
        <ChessBoard
          board={board}
          onSquareClick={handleSquareClick}
          selectedSquare={selectedSquare}
          lastMove={lastMove}
          flipped={true}
        />

        <div className="bg-white rounded-lg shadow-lg p-6 w-80">
          <h3 className="text-lg font-bold mb-4 text-gray-800">Move List</h3>
          <div className="space-y-2 max-h-[600px] overflow-y-auto">
            {line.moves.map((move, idx) => {
              const moveNum = Math.floor(idx / 2) + 1;
              const isWhite = idx % 2 === 0;
              const isCurrent = idx === moveIndex;
              const isPast = idx < moveIndex;

              return (
                <div
                  key={idx}
                  className={`flex items-center gap-2 p-2 rounded ${
                    isCurrent ? 'bg-blue-100 border-2 border-blue-500' :
                    isPast ? 'bg-gray-100 text-gray-500' : 'bg-white'
                  }`}
                >
                  {isWhite && (
                    <span className="font-semibold text-gray-700 w-8">{moveNum}.</span>
                  )}
                  {!isWhite && <span className="w-8"></span>}
                  <span className={`font-mono ${isPast ? 'line-through' : ''}`}>
                    {move}
                  </span>
                  {isCurrent && <span className="text-blue-600 font-semibold ml-auto">←</span>}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
