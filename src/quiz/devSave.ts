// 開発サーバー(npm run dev)で動かしているときだけ使える、ジャンルの保存
// vite.config.ts の devQuestionSaver が受け取り、public/questions/ にファイルを書く

import type { Question } from './question'
import type { GenreEntry } from './validate'

export async function devSaveGenre(
  genre: GenreEntry,
  questions: Question[],
): Promise<void> {
  const response = await fetch('/__dev/save-genre', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ genre, questions }),
  })
  if (!response.ok) {
    throw new Error(await response.text())
  }
}
