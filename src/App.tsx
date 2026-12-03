import type { Question } from './quiz/question'
import { GameScreen } from './screens/GameScreen'

type AppProps = {
  questions: Question[]
}

// アプリ全体の一番外側のコンポーネント。12-6 で画面の切り替えをここに書く
function App({ questions }: AppProps) {
  return (
    <>
      <h1>Study Arcade</h1>
      <GameScreen questions={questions} />
    </>
  )
}

export default App
