export interface Position {
  rank: number;
  file: number;
}

export interface Piece {
  type: 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
  color: 'w' | 'b';
}

export type Board = (Piece | null)[][];

export function createInitialBoard(): Board {
  const board: Board = Array(8).fill(null).map(() => Array(8).fill(null));

  const backRank: ('r' | 'n' | 'b' | 'q' | 'k' | 'b' | 'n' | 'r')[] = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];

  for (let i = 0; i < 8; i++) {
    board[1][i] = { type: 'p', color: 'w' };
    board[6][i] = { type: 'p', color: 'b' };
    board[0][i] = { type: backRank[i], color: 'w' };
    board[7][i] = { type: backRank[i], color: 'b' };
  }

  return board;
}

export function fileToIndex(file: string): number {
  return file.charCodeAt(0) - 'a'.charCodeAt(0);
}

export function rankToIndex(rank: string): number {
  return 8 - parseInt(rank);
}

export function positionToSquare(rank: number, file: number): string {
  return String.fromCharCode('a'.charCodeAt(0) + file) + (8 - rank);
}

export function parseMove(move: string): { from?: Position; to: Position; piece?: string; capture?: boolean; promotion?: string; castle?: 'O-O' | 'O-O-O' } {
  if (move === 'O-O' || move === 'O-O-O') {
    return { castle: move, to: { rank: 0, file: 0 } };
  }

  const captureMatch = move.match(/([NBRQK])?([a-h])?([1-8])?(x)?([a-h][1-8])(=[NBRQ])?/);
  const normalMatch = move.match(/([NBRQK])?([a-h])?([1-8])?([a-h][1-8])(=[NBRQ])?/);
  const pawnCaptureMatch = move.match(/([a-h])x([a-h][1-8])(=[NBRQ])?/);

  if (captureMatch) {
    return {
      piece: captureMatch[1] || 'p',
      from: {
        rank: captureMatch[3] ? rankToIndex(captureMatch[3]) : -1,
        file: captureMatch[2] ? fileToIndex(captureMatch[2]) : -1
      },
      to: {
        rank: rankToIndex(captureMatch[5][1]),
        file: fileToIndex(captureMatch[5][0])
      },
      capture: true,
      promotion: captureMatch[6]?.substring(1)
    };
  } else if (pawnCaptureMatch) {
    return {
      piece: 'p',
      from: {
        rank: -1,
        file: fileToIndex(pawnCaptureMatch[1])
      },
      to: {
        rank: rankToIndex(pawnCaptureMatch[2][1]),
        file: fileToIndex(pawnCaptureMatch[2][0])
      },
      capture: true,
      promotion: pawnCaptureMatch[3]?.substring(1)
    };
  } else if (normalMatch) {
    return {
      piece: normalMatch[1] || 'p',
      from: {
        rank: normalMatch[3] ? rankToIndex(normalMatch[3]) : -1,
        file: normalMatch[2] ? fileToIndex(normalMatch[2]) : -1
      },
      to: {
        rank: rankToIndex(normalMatch[4][1]),
        file: fileToIndex(normalMatch[4][0])
      },
      promotion: normalMatch[5]?.substring(1)
    };
  }

  throw new Error(`Unable to parse move: ${move}`);
}

export function applyMove(board: Board, move: string, color: 'w' | 'b'): Board {
  const newBoard = board.map(row => [...row]);
  const parsed = parseMove(move);

  if (parsed.castle) {
    const rank = color === 'w' ? 0 : 7;
    if (parsed.castle === 'O-O') {
      newBoard[rank][4] = null;
      newBoard[rank][7] = null;
      newBoard[rank][6] = { type: 'k', color };
      newBoard[rank][5] = { type: 'r', color };
    } else {
      newBoard[rank][4] = null;
      newBoard[rank][0] = null;
      newBoard[rank][2] = { type: 'k', color };
      newBoard[rank][3] = { type: 'r', color };
    }
    return newBoard;
  }

  const pieceType = (parsed.piece === 'p' ? 'p' : parsed.piece?.toLowerCase()) as 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
  let fromPos: Position | null = null;

  for (let rank = 0; rank < 8; rank++) {
    for (let file = 0; file < 8; file++) {
      const piece = newBoard[rank][file];
      if (piece && piece.color === color && piece.type === pieceType) {
        if (parsed.from) {
          if (parsed.from.rank !== -1 && parsed.from.rank !== rank) continue;
          if (parsed.from.file !== -1 && parsed.from.file !== file) continue;
        }

        if (canMoveTo(newBoard, { rank, file }, parsed.to, piece)) {
          fromPos = { rank, file };
          break;
        }
      }
    }
    if (fromPos) break;
  }

  if (!fromPos) {
    throw new Error(`Cannot find piece to move: ${move}`);
  }

  newBoard[parsed.to.rank][parsed.to.file] = newBoard[fromPos.rank][fromPos.file];
  newBoard[fromPos.rank][fromPos.file] = null;

  if (parsed.promotion) {
    newBoard[parsed.to.rank][parsed.to.file] = {
      type: parsed.promotion.toLowerCase() as 'q' | 'r' | 'b' | 'n',
      color
    };
  }

  return newBoard;
}

function canMoveTo(board: Board, from: Position, to: Position, piece: Piece): boolean {
  if (from.rank === to.rank && from.file === to.file) return false;

  const dr = to.rank - from.rank;
  const df = to.file - from.file;

  switch (piece.type) {
    case 'p': {
      const direction = piece.color === 'w' ? -1 : 1;
      const startRank = piece.color === 'w' ? 6 : 1;

      if (df === 0) {
        if (dr === direction && !board[to.rank][to.file]) return true;
        if (from.rank === startRank && dr === 2 * direction &&
            !board[to.rank][to.file] && !board[from.rank + direction][from.file]) return true;
      } else if (Math.abs(df) === 1 && dr === direction) {
        if (board[to.rank][to.file]) return true;
      }
      return false;
    }

    case 'n':
      return (Math.abs(dr) === 2 && Math.abs(df) === 1) ||
             (Math.abs(dr) === 1 && Math.abs(df) === 2);

    case 'b':
      if (Math.abs(dr) !== Math.abs(df)) return false;
      return isPathClear(board, from, to);

    case 'r':
      if (dr !== 0 && df !== 0) return false;
      return isPathClear(board, from, to);

    case 'q':
      if (dr !== 0 && df !== 0 && Math.abs(dr) !== Math.abs(df)) return false;
      return isPathClear(board, from, to);

    case 'k':
      return Math.abs(dr) <= 1 && Math.abs(df) <= 1;
  }
}

function isPathClear(board: Board, from: Position, to: Position): boolean {
  const dr = Math.sign(to.rank - from.rank);
  const df = Math.sign(to.file - from.file);

  let r = from.rank + dr;
  let f = from.file + df;

  while (r !== to.rank || f !== to.file) {
    if (board[r][f]) return false;
    r += dr;
    f += df;
  }

  return true;
}

export function isValidUserMove(board: Board, from: Position, to: Position, color: 'w' | 'b', expectedMove: string): boolean {
  const piece = board[from.rank][from.file];
  if (!piece || piece.color !== color) return false;

  if (!canMoveTo(board, from, to, piece)) return false;

  const fromSquare = positionToSquare(from.rank, from.file);
  const toSquare = positionToSquare(to.rank, to.file);
  const isCapture = board[to.rank][to.file] !== null;

  let userMove = '';
  if (piece.type !== 'p') {
    userMove += piece.type.toUpperCase();
  }

  if (isCapture) {
    if (piece.type === 'p') {
      userMove += fromSquare[0];
    }
    userMove += 'x';
  }

  userMove += toSquare;

  const expectedNormalized = expectedMove.replace(/[+#]/g, '');
  const userNormalized = userMove.replace(/[+#]/g, '');

  if (userNormalized === expectedNormalized) return true;

  if (piece.type === 'p' && !isCapture) {
    return toSquare === expectedNormalized;
  }

  return false;
}
