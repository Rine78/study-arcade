import { type Cell, BLACK, WHITE, countStones } from '../othello/rules'
import { totalMistakes } from '../quiz/mistakes'

type PlayersProps = {
  board: Cell[][]
  blackMistakes: number[][]
  whiteMistakes: number[][]
  activePlayer: Cell | null // 手番のプレイヤー(ゲームが終わったら null)
  name: (player: Cell) => string // プレイヤーの表示名を返す関数
}

// 2人のプレイヤーの欄(石の数と誤答回数)
export function Players({
  board,
  blackMistakes,
  whiteMistakes,
  activePlayer,
  name,
}: PlayersProps) {
  return (
    <div className="players">
      {[BLACK, WHITE].map((player) => {
        const mistakes = player === BLACK ? blackMistakes : whiteMistakes
        let className = `player ${player}`
        if (player === activePlayer) className += ' active'
        return (
          <div key={player} className={className}>
            <span className={`player-stone ${player}`} />
            <div>
              <div className="player-name">{name(player)}</div>
              {/* スマホでも途中で折り返さないように、2行に分ける */}
              <div className="player-info">石:{countStones(board, player)}個</div>
              <div className="player-info">
                誤答回数:{totalMistakes(mistakes)}回
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
