// 開発サーバー(npm run dev)で動かしているときだけ使える、ジャンルの保存・編集
// vite.config.ts の devQuestionSaver が受け取り、public/questions/ のファイルを書き換える

import type { Question } from './question'
import type { GenreEntry, GenreUpdate } from './validate'

// 開発サーバーにデータを送り、失敗したら理由をエラーにする
async function post(url: string, data: unknown): Promise<string> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  const text = await response.text()
  if (!response.ok) throw new Error(text)
  return text
}

// 問題をジャンルとして保存する(同じ id があれば上書き)
export async function devSaveGenre(
  genre: GenreEntry,
  questions: Question[],
): Promise<void> {
  await post('/__dev/save-genre', { genre, questions })
}

// ジャンル一覧の名前・説明・id・並び順を書き換える(id が変わったら問題ファイルの名前も変える)
export async function devUpdateGenres(updates: GenreUpdate[]): Promise<string> {
  return post('/__dev/update-genres', { updates })
}
