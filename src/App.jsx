
import React, { useState } from "react";
import "./App.css";

function App() {

  const [board, setBoard] = useState(
    Array.from({ length: 9 }, () => Array(9).fill(""))
  );

  const [message, setMessage] = useState("");

  const [conflictingCells, setConflictingCells] = useState([]);

  function handleChange(rowIndex, colIndex, value){
    if (value !== "" && !/^[1-9]$/.test(value)) {
      return;
    }
    const updatedBoard =board.map(row=>[...row])
    updatedBoard[rowIndex][colIndex]=  value;
    setBoard(updatedBoard)
    setMessage("");
    setConflictingCells([]);

  }

   function isValidRow(row, rowIndex, conflicts) {
  const seen = new Map();

  row.forEach((value, colIndex) => {
    if (value === "") {
      return;
    }

    if (seen.has(value)) {
      conflicts.push({
        row: rowIndex,
        col: colIndex
      });

      conflicts.push({
        row: rowIndex,
        col: seen.get(value)
      });
    } else {
      seen.set(value, colIndex);
    }
  });
}
//     const testRow = ["2", "5", "7", "5", "", "", "", "", ""];
// const testConflicts = [];

// isValidRow(testRow, 0, testConflicts);

// console.log(testConflicts);
function validateBoard() {
  const conflicts = [];

  // 1. Validate all rows
  board.forEach((row, rowIndex) => {
    isValidRow(row, rowIndex, conflicts);
  });

  // 2. Validate all columns
  for (let colIndex = 0; colIndex < 9; colIndex++) {
    isValidColumn(board, colIndex, conflicts);
  }

  // 3. Validate all 3×3 boxes
  for (let boxRow = 0; boxRow < 9; boxRow += 3) {
    for (let boxCol = 0; boxCol < 9; boxCol += 3) {
      isValidBox(board, boxRow, boxCol, conflicts);
    }
  }

  // 4. Store conflicts
  setConflictingCells(conflicts);
  if (conflicts.length > 0) {
  setMessage("Invalid Sudoku! Conflicts found.");
} else {
  setMessage("Sudoku is valid so far!");
}

  console.log(conflicts);
}
function isValidColumn(board, colIndex, conflicts) {
  const seen = new Map();

  for (let rowIndex = 0; rowIndex < 9; rowIndex++) {
    const value = board[rowIndex][colIndex];

    // Ignore empty cells
    if (value === "") {
      continue;
    }

    if (seen.has(value)) {
      // Store current duplicate cell
      conflicts.push({
        row: rowIndex,
        col: colIndex
      });

      // Store the original cell
      conflicts.push({
        row: seen.get(value),
        col: colIndex
      });

    } else {
      // Store number and its row index
      seen.set(value, rowIndex);
    }
  }
}
function isValidBox(board, boxRow, boxCol, conflicts) {
  const seen = new Map();

  const startRow = boxRow;
  const startCol = boxCol;

  for (let row = startRow; row < startRow + 3; row++) {
    for (let col = startCol; col < startCol + 3; col++) {

      const value = board[row][col];

      if (value === "") {
        continue;
      }

      if (seen.has(value)) {

        conflicts.push({
          row: row,
          col: col
        });

        const previousCell = seen.get(value);

        conflicts.push({
          row: previousCell.row,
          col: previousCell.col
        });

      } else {
        seen.set(value, {
          row: row,
          col: col
        });
      }
    }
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
  <div className="container">
    <h1>Sudoku Validator</h1>

    <p>Enter numbers 1–9 and validate the board.</p>
    {message && <p>{message}</p>}

    <div className="board">
      {board.map((row, rowIndex) =>
        row.map((cell, colIndex) => (
          <input
            key={`${rowIndex}-${colIndex}`}
            type="text"
            className={`cell ${
              conflictingCells.some(
                (cell) => cell.row === rowIndex && cell.col === colIndex,
              )
                ? "conflict"
                : ""
            }`}
            value={cell}
            maxLength={1}
            inputMode="numeric"
            onChange={(e) => handleChange(rowIndex, colIndex, e.target.value)}
          />
        )),
      )}
    </div>

    <div className="buttons">
      <button onClick={validateBoard}>Validate</button>
      <button onClick={clearBoard}>Clear</button>
    </div>
    {message && <p>{message}</p>}
  </div>
);

}

export default App;
