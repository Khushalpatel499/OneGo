import { useState } from 'react'

type Cell = 'X' | 'O' | null
const WINS = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]

function checkWinner(b: Cell[]): { winner: Cell; line: number[] } | null {
  for (const [a, c, d] of WINS) {
    if (b[a] && b[a] === b[c] && b[a] === b[d]) return { winner: b[a], line: [a, c, d] }
  }
  return null
}

export default function TicTacToe() {
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null))
  const [xTurn, setXTurn] = useState(true)
  const [score, setScore] = useState<{ X: number; O: number; D: number }>({ X: 0, O: 0, D: 0 })

  const win = checkWinner(board)
  const isDraw = !win && board.every(Boolean)
  const status = win ? `${win.winner} wins!` : isDraw ? "It's a draw!" : `${xTurn ? 'X' : 'O'}'s turn`

  function click(i: number) {
    if (board[i] || win || isDraw) return
    const next = [...board]
    next[i] = xTurn ? 'X' : 'O'
    setBoard(next)
    setXTurn(!xTurn)
    const w = checkWinner(next)
    const d = !w && next.every(Boolean)
    if (w) setScore(s => ({ ...s, [w.winner as 'X' | 'O']: s[w.winner as 'X' | 'O'] + 1 }))
    else if (d) setScore(s => ({ ...s, D: s.D + 1 }))
  }

  function reset() {
    setBoard(Array(9).fill(null))
    setXTurn(true)
  }

  return (
    <div className="max-w-xs mx-auto space-y-5 p-4 pb-20 md:pb-4 animate-fade-in text-center">
      {/* Score */}
      <div className="flex justify-center gap-8">
        {[['X', score.X], ['Draw', score.D], ['O', score.O]].map(([k, v]) => (
          <div key={k as string}>
            <p className="text-2xl font-black text-primary">{v}</p>
            <p className="text-xs text-muted-foreground">{k}</p>
          </div>
        ))}
      </div>

      {/* Status */}
      <p className={`text-lg font-bold ${win ? 'text-primary' : isDraw ? 'text-yellow-500' : 'text-muted-foreground'}`}>
        {status}
      </p>

      {/* Board */}
      <div className="grid grid-cols-3 gap-2 mx-auto w-fit">
        {board.map((cell, i) => {
          const isWinCell = win?.line.includes(i)
          return (
            <button key={i} onClick={() => click(i)}
              className={`w-24 h-24 rounded-xl text-4xl font-black transition-all active:scale-95
                ${cell ? 'cursor-default' : 'hover:bg-muted/80 cursor-pointer'}
                ${isWinCell ? 'bg-primary text-primary-foreground' : 'bg-muted'}
                ${cell === 'X' && !isWinCell ? 'text-blue-500' : ''}
                ${cell === 'O' && !isWinCell ? 'text-rose-500' : ''}`}>
              {cell}
            </button>
          )
        })}
      </div>

      <button onClick={reset}
        className="px-6 py-2 rounded-xl bg-primary text-primary-foreground font-bold transition-transform active:scale-95">
        New Game
      </button>
    </div>
  )
}
