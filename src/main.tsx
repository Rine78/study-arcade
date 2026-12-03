import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './style.css'
import App from './App'
import { loadQuestions } from './quiz/question'

// 問題ファイルを読み込み終わってから、画面を表示する(main.ts と同じやり方)
const questions = await loadQuestions('sample')

// index.html の <div id="app"> の中に、React で作った画面を表示する
createRoot(document.getElementById('app')!).render(
  <StrictMode>
    <App questions={questions} />
  </StrictMode>,
)
