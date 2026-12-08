
import { useState } from "react";
import "./App.css";

function App() {
  const [board, setBoard] = useState(
    Array.from({ length: 9 }, () => Array(9).fill(""))
  );
  const [message, setMessage] = useState("");
  const [conflictingCells, setConflictingCells] = useState([]);

  function handleChange(rowIndex, colIndex, value) {
    if (value !== "" && !/^[1-9]$/.test(value)) {
      return;
    }
    const updatedBoard = board.map((row) => [...row]);
    updatedBoard[rowIndex][colIndex] = value;
    setBoard(updatedBoard);
    setMessage("");
    setConflictingCells([]);
  }

  function addConflict(conflicts, row, col) {
    conflicts.add(`${row}-${col}`);
  }

  function validateBoard() {
    const conflicts = new Set();

    board.forEach((row, rowIndex) => {
      const seen = new Map();
      row.forEach((value, colIndex) => {
        if (value === "") return;
        if (seen.has(value)) {
          addConflict(conflicts, rowIndex, colIndex);
          addConflict(conflicts, rowIndex, seen.get(value));
        } else {
          seen.set(value, colIndex);
        }
      });
    });

    for (let colIndex = 0; colIndex < 9; colIndex++) {
      const seen = new Map();
      for (let rowIndex = 0; rowIndex < 9; rowIndex++) {
        const value = board[rowIndex][colIndex];
        if (value === "") continue;
        if (seen.has(value)) {
          addConflict(conflicts, rowIndex, colIndex);
          addConflict(conflicts, seen.get(value), colIndex);
        } else {
          seen.set(value, rowIndex);
        }
      }
    }

    for (let boxRow = 0; boxRow < 9; boxRow += 3) {
      for (let boxCol = 0; boxCol < 9; boxCol += 3) {
        const seen = new Map();
        for (let row = boxRow; row < boxRow + 3; row++) {
          for (let col = boxCol; col < boxCol + 3; col++) {
            const value = board[row][col];
            if (value === "") continue;
            if (seen.has(value)) {
              addConflict(conflicts, row, col);
              const previousCell = seen.get(value);
              addConflict(conflicts, previousCell.row, previousCell.col);
            } else {
              seen.set(value, { row, col });
            }
          }
        }
      }
    }

    const conflictingCells = Array.from(conflicts, (key) => {
      const [row, col] = key.split("-").map(Number);
      return { row, col };
    });
    setConflictingCells(conflictingCells);

    if (conflictingCells.length > 0) {
      setMessage("Invalid Sudoku! Conflicts found.");
    } else if (board.every((row) => row.every((value) => value !== ""))) {
      setMessage("Sudoku is valid!");
    } else {
      setMessage("Sudoku is valid so far!");
    }
  }

  function clearBoard() {
    setBoard(
      Array.from({ length: 9 }, () => Array(9).fill(""))
    );
    setMessage("");
    setConflictingCells([]);
  }

  return (
    <main className="container">
      <h1>Sudoku Validator</h1>
      <p className="instructions">Enter numbers 1–9 and validate the board.</p>

      {message && (
        <p
          className={`status ${
            message.startsWith("Invalid") ? "status-invalid" : "status-valid"
          }`}
          role="status"
          aria-live="polite"
        >
          {message}
        </p>
      )}

      <div className="board" aria-label="Sudoku board">
        {board.map((row, rowIndex) =>
          row.map((cell, colIndex) => {
            const isConflict = conflictingCells.some(
              (conflict) =>
                conflict.row === rowIndex && conflict.col === colIndex
            );
            const blockEdge = [
              rowIndex % 3 === 0 ? "box-top" : "",
              colIndex % 3 === 0 ? "box-left" : "",
              rowIndex === 8 ? "box-bottom" : "",
              colIndex === 8 ? "box-right" : "",
            ]
              .filter(Boolean)
              .join(" ");

            return (
              <input
                key={`${rowIndex}-${colIndex}`}
                type="text"
                className={`cell ${isConflict ? "conflict" : ""} ${blockEdge}`}
                value={cell}
                maxLength={1}
                inputMode="numeric"
                aria-label={`Row ${rowIndex + 1}, column ${colIndex + 1}`}
                onChange={(e) =>
                  handleChange(rowIndex, colIndex, e.target.value)
                }
              />
            );
          })
        )}
      </div>

      <div className="buttons">
        <button type="button" onClick={validateBoard}>Validate</button>
        <button type="button" onClick={clearBoard}>Clear</button>
      </div>
    </main>
  );
}

export default App;
