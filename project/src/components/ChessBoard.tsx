import { useState } from 'react';
import { Board, Piece, Position, positionToSquare } from '../utils/chessLogic';

interface ChessBoardProps {
  board: Board;
  onSquareClick: (rank: number, file: number) => void;
  selectedSquare: Position | null;
  lastMove: { from: Position; to: Position } | null;
  flipped?: boolean;
}

const pieceSymbols: Record<string, string> = {
  'wp': '♙', 'wn': '♘', 'wb': '♗', 'wr': '♖', 'wq': '♕', 'wk': '♔',
  'bp': '♟', 'bn': '♞', 'bb': '♝', 'br': '♜', 'bq': '♛', 'bk': '♚'
};

export default function ChessBoard({ board, onSquareClick, selectedSquare, lastMove, flipped = false }: ChessBoardProps) {
  const [draggedPiece, setDraggedPiece] = useState<{ piece: Piece; from: Position } | null>(null);

  const renderSquare = (rank: number, file: number) => {
    const displayRank = flipped ? 7 - rank : rank;
    const displayFile = flipped ? 7 - file : file;
    const piece = board[displayRank][displayFile];
    const isLight = (displayRank + displayFile) % 2 === 0;
    const isSelected = selectedSquare?.rank === displayRank && selectedSquare?.file === displayFile;
    const isLastMoveSquare = lastMove && (
      (lastMove.from.rank === displayRank && lastMove.from.file === displayFile) ||
      (lastMove.to.rank === displayRank && lastMove.to.file === displayFile)
    );

    let bgColor = isLight ? 'bg-amber-100' : 'bg-amber-700';
    if (isSelected) {
      bgColor = 'bg-yellow-400';
    } else if (isLastMoveSquare) {
      bgColor = isLight ? 'bg-yellow-200' : 'bg-yellow-600';
    }

    const handleDragStart = (e: React.DragEvent) => {
      if (piece) {
        setDraggedPiece({ piece, from: { rank: displayRank, file: displayFile } });
        e.dataTransfer.effectAllowed = 'move';
      }
    };

    const handleDrop = (e: React.DragEvent) => {
      e.preventDefault();
      if (draggedPiece) {
        onSquareClick(displayRank, displayFile);
        setDraggedPiece(null);
      }
    };

    const handleDragOver = (e: React.DragEvent) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
    };

    return (
      <div
        key={`${rank}-${file}`}
        className={`${bgColor} relative transition-colors duration-200`}
        onClick={() => onSquareClick(displayRank, displayFile)}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        {piece && (
          <div
            className="text-6xl flex items-center justify-center w-full h-full cursor-pointer select-none"
            draggable
            onDragStart={handleDragStart}
          >
            {pieceSymbols[piece.color + piece.type]}
          </div>
        )}
        {rank === 7 && (
          <div className="absolute bottom-0 right-1 text-xs font-semibold opacity-60">
            {String.fromCharCode('a'.charCodeAt(0) + file)}
          </div>
        )}
        {file === 0 && (
          <div className="absolute top-0 left-1 text-xs font-semibold opacity-60">
            {8 - rank}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="grid grid-cols-8 w-[640px] h-[640px] border-4 border-gray-800 shadow-2xl">
      {Array.from({ length: 64 }).map((_, i) => {
        const rank = Math.floor(i / 8);
        const file = i % 8;
        return renderSquare(rank, file);
      })}
    </div>
  );
}
