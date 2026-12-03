import { createInitialBoard } from './othello/rules'
import { Board } from './components/Board'

// アプリ全体の一番外側のコンポーネント。12-6 で画面の切り替えをここに書く
function App() {
  // 12-2 では表示だけなので、普通の変数で盤面を作る(12-3 で state に変える)
  const board = createInitialBoard()

  return (
    <>
      <h1>Study Arcade</h1>
      <div className="game">
        <Board board={board} />
      </div>
    </>
  )
}

export default App
