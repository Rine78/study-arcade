// 問題エディタで作業中の問題を、ブラウザ(localStorage)に保存する
// localStorage は、ページを閉じても残る、ブラウザの中の小さな保存場所

import type { Question } from './question'
import { parseQuestions } from './validate'

const STORAGE_KEY = 'study-arcade:editor-draft'

export function loadDraft(): Question[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === null) return []
    // 形のおかしい問題は取り除いて使う
    return parseQuestions(JSON.parse(raw)).questions
  } catch {
    return []
  }
}

export function saveDraft(questions: Question[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(questions))
}
