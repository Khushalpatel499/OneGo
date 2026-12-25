import { useState } from 'react'

type Choice = 'rock' | 'paper' | 'scissors'
type Outcome = 'win' | 'lose' | 'draw'

const CHOICES: Choice[] = ['rock', 'paper', 'scissors']
const EMOJI: Record<Choice, string> = { rock: '🪨', paper: '📄', scissors: '✂️' }
const BEATS: Record<Choice, Choice> = { rock: 'scissors', paper: 'rock', scissors: 'paper' }

function getOutcome(player: Choice, cpu: Choice): Outcome {
  if (player === cpu) return 'draw'
  return BEATS[player] === cpu ? 'win' : 'lose'
}

export default function RockPaperScissors() {
  const [player, setPlayer] = useState<Choice | null>(null)
  const [cpu, setCpu] = useState<Choice | null>(null)
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const [score, setScore] = useState({ win: 0, lose: 0, draw: 0 })
  const [animating, setAnimating] = useState(false)

  function play(choice: Choice) {
    if (animating) return
    setAnimating(true)
    setPlayer(choice)
    setCpu(null)
    setOutcome(null)

    setTimeout(() => {
      const cpuChoice = CHOICES[Math.floor(Math.random() * 3)]
      const result = getOutcome(choice, cpuChoice)
      setCpu(cpuChoice)
      setOutcome(result)
      setScore(s => ({ ...s, [result]: s[result] + 1 }))
      setAnimating(false)
    }, 600)
  }

  const outcomeText: Record<Outcome, string> = {
    win: '🎉 You Win!',
    lose: '😔 You Lose!',
    draw: '🤝 Draw!',
  }
  const outcomeColor: Record<Outcome, string> = {
    win: 'text-green-500',
    lose: 'text-red-500',
    draw: 'text-yellow-500',
  }

  return (
    <div className="max-w-sm mx-auto space-y-6 p-4 pb-20 md:pb-4 animate-fade-in text-center">
      {/* Score */}
      <div className="flex justify-center gap-6">
        {(['win', 'draw', 'lose'] as Outcome[]).map(k => (
          <div key={k} className="text-center">
            <p className="text-2xl font-black text-primary">{score[k]}</p>
            <p className="text-xs text-muted-foreground capitalize">{k}</p>
          </div>
        ))}
      </div>

      {/* Arena */}
      <div className="flex items-center justify-around rounded-2xl border bg-card p-6 min-h-[120px]">
        <div className="text-center space-y-1">
          <div className={`text-6xl transition-all duration-300 ${animating ? 'opacity-20 scale-75' : 'opacity-100 scale-100'}`}>
            {player ? EMOJI[player] : '❓'}
          </div>
          <p className="text-xs text-muted-foreground">You</p>
        </div>
        <div className="text-2xl font-black text-muted-foreground">VS</div>
        <div className="text-center space-y-1">
          <div className={`text-6xl transition-all duration-300 ${animating ? 'opacity-20 scale-75 animate-bounce' : 'opacity-100 scale-100'}`}>
            {cpu ? EMOJI[cpu] : '🤖'}
          </div>
          <p className="text-xs text-muted-foreground">CPU</p>
        </div>
      </div>

      {/* Outcome */}
      <div className="min-h-[40px] flex items-center justify-center">
        {outcome && !animating && (
          <p className={`text-2xl font-black animate-fade-in ${outcomeColor[outcome]}`}>
            {outcomeText[outcome]}
          </p>
        )}
      </div>

      {/* Choices */}
      <div className="flex justify-center gap-4">
        {CHOICES.map(c => (
          <button key={c} onClick={() => play(c)} disabled={animating}
            className={`w-20 h-20 rounded-2xl text-4xl transition-all active:scale-90 shadow-md hover:shadow-lg disabled:opacity-50 ${player === c && outcome ? 'ring-2 ring-primary' : 'bg-muted hover:bg-muted/80'}`}>
            {EMOJI[c]}
          </button>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">Tap to play</p>
    </div>
  )
}
