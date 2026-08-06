// Sudoku puzzle generator and validator

type Board = (number | null)[][];
type Difficulty = 'easy' | 'medium' | 'hard' | 'expert';

const CLUES: Record<Difficulty, number> = {
  easy: 45,
  medium: 35,
  hard: 28,
  expert: 22,
};

function createEmptyBoard(): Board {
  return Array.from({ length: 9 }, () => Array(9).fill(null));
}

function isValid(board: Board, row: number, col: number, num: number): boolean {
  // Check row
  if (board[row].includes(num)) return false;
  // Check column
  if (board.map((r) => r[col]).includes(num)) return false;
  // Check 3x3 box
  const boxRow = Math.floor(row / 3) * 3;
  const boxCol = Math.floor(col / 3) * 3;
  for (let r = boxRow; r < boxRow + 3; r++) {
    for (let c = boxCol; c < boxCol + 3; c++) {
      if (board[r][c] === num) return false;
    }
  }
  return true;
}

function solve(board: Board): boolean {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (board[row][col] === null) {
        const nums = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
        for (const num of nums) {
          if (isValid(board, row, col, num)) {
            board[row][col] = num;
            if (solve(board)) return true;
            board[row][col] = null;
          }
        }
        return false;
      }
    }
  }
  return true;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function generatePuzzle(difficulty: Difficulty): { puzzle: Board; solution: Board } {
  const solution = createEmptyBoard();
  solve(solution);

  const puzzle: Board = solution.map((row) => [...row]);
  const clues = CLUES[difficulty];
  const cellsToRemove = 81 - clues;

  const positions = shuffle(
    Array.from({ length: 81 }, (_, i) => [Math.floor(i / 9), i % 9])
  );

  let removed = 0;
  for (const [r, c] of positions) {
    if (removed >= cellsToRemove) break;
    puzzle[r][c] = null;
    removed++;
  }

  return { puzzle, solution };
}

export function validateBoard(userBoard: Board, solution: Board): boolean[][] {
  return userBoard.map((row, r) =>
    row.map((val, c) => val !== null && val !== solution[r][c])
  );
}

export function isComplete(userBoard: Board, solution: Board): boolean {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (userBoard[r][c] !== solution[r][c]) return false;
    }
  }
  return true;
}

export type { Board, Difficulty };
