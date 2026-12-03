import { shuffle } from './random'

export type Question = {
  id: string
  text: string
  choices: string[]
  answerIndex: number
  explanation?: string
  // 解答するマスを決める前に見せる、問題文の先頭の文字数(省略したら DEFAULT_PREVIEW_LENGTH)
  previewLength?: number
  // 出典(例:令和6年度 春期 応用情報技術者試験 午前 問1)。画面では先頭に「出典：」を付けて表示する
  source?: string
  // 元の問題を改変したか(出典の後ろに「(一部改変)」と表示する)
  modified?: boolean
  // 改変の内容(省略できる。例:問題文を一部省略)。書いた場合は改変ありとみなす
  modification?: string
  // ゲームが選択肢の順番を入れ替えたときに付ける印(ファイルには保存しない)
  choicesShuffled?: boolean
}

// 選択肢の入れ替えを表す言葉(出典の改変の表記に使う)
export const SHUFFLED_NOTE = '選択肢の順番を変更'

// 画面に出す出典の文字。出典がなければ null
// (データ側に「出典：」が書いてあっても、二重にならないようにする)
// 例:出典：令和6年度 春期 応用情報技術者試験 午前 問1(一部改変：問題文を一部省略、選択肢の順番を変更)
export function sourceLabel(question: Question): string | null {
  if (question.source === undefined) return null
  const body = question.source.trim().replace(/^出典[:：]\s*/, '')
  if (body === '') return null

  // 改変の内容を並べる(作った人が書いた内容 → ゲームが入れ替えた印 の順)
  const notes: string[] = []
  const modification = question.modification?.trim() ?? ''
  if (modification !== '') notes.push(modification)
  if (question.choicesShuffled === true) notes.push(SHUFFLED_NOTE)

  const isModified = question.modified === true || notes.length > 0
  if (!isModified) return `出典：${body}`
  if (notes.length === 0) return `出典：${body}（一部改変）`
  return `出典：${body}（一部改変：${notes.join('、')}）`
}

// 選択肢の順番を入れ替えた、新しい問題を返す(元の問題は変えない)
// 正解の番号は、入れ替えた後の並びに合わせて付け直す
export function shuffleChoices(question: Question): Question {
  // 0, 1, 2, 3 … の並びを入れ替え、「新しい i 番目に、元の何番目を置くか」を決める
  const order = shuffle(question.choices.map((_, i) => i))
  const changed = order.some((from, to) => from !== to)
  return {
    ...question,
    choices: order.map((from) => question.choices[from]),
    answerIndex: order.indexOf(question.answerIndex),
    // たまたま元と同じ並びになったときは、入れ替えていないものとして扱う
    choicesShuffled: changed || question.choicesShuffled === true,
  }
}

// previewLength を書いていない問題で見せる文字数
export const DEFAULT_PREVIEW_LENGTH = 5

export async function loadQuestions(name: string): Promise<Question[]> {
  const url = `${import.meta.env.BASE_URL}questions/${name}.json`
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(
      `問題ファイルの読み取りに失敗しました: ${url} (${response.status})`,
    )
  }
  return await response.json()
}

export function isCorrect(question: Question, choiceIndex: number): boolean {
  return question.answerIndex === choiceIndex
}

// マスの情報に出す、問題文の先頭(問題ごとの previewLength に合わせる)
export function cellPreview(question: Question): string {
  return previewText(question, question.previewLength ?? DEFAULT_PREVIEW_LENGTH)
}

export function previewText(question: Question, length: number): string {
  let text = question.text.slice(0, length)
  if (length < question.text.length) {
    text += '…'
  }
  return text
}
