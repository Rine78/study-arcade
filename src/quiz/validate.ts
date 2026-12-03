// 問題ファイル・ジャンル一覧の中身が正しい形かを確かめる
// (ブラウザでも、開発サーバー(vite.config.ts)でも使うので、ブラウザ専用の機能は使わない)

import type { Question } from './question'
import { findAnswerIndex, makeAnswerCheck } from './answerCode'

// 1問あたりの選択肢の数(4択)
export const CHOICE_COUNT = 4

// 値がオブジェクト({ ... })かどうか
function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

// 正解の番号を決める。ファイルには answerIndex か answerCheck のどちらかを書く
function resolveAnswer(value: Record<string, unknown>): {
  index: number | null
  error?: string
} {
  if (value.answerIndex !== undefined) {
    const answerIndex = value.answerIndex
    if (
      typeof answerIndex !== 'number' ||
      !Number.isInteger(answerIndex) ||
      answerIndex < 0 ||
      answerIndex >= CHOICE_COUNT
    ) {
      return {
        index: null,
        error: `正解が選ばれていません(answerIndex は 0〜${CHOICE_COUNT - 1})`,
      }
    }
    return { index: answerIndex }
  }
  if (typeof value.answerCheck === 'string') {
    if (typeof value.id !== 'string' || value.id === '') {
      return { index: null, error: 'answerCheck を使うときは id が必要です' }
    }
    const choices = value.choices
    if (!Array.isArray(choices) || !choices.every((c) => typeof c === 'string')) {
      return { index: null } // 選択肢のおかしさは、別のエラーで知らせている
    }
    const index = findAnswerIndex(
      value.id,
      choices.map((c) => c.trim()),
      value.answerCheck,
    )
    if (index < 0) {
      return {
        index: null,
        error:
          '正解(answerCheck)に合う選択肢がありません。選択肢の文字か id が変わった可能性があります',
      }
    }
    return { index }
  }
  return {
    index: null,
    error: `正解が選ばれていません(answerIndex は 0〜${CHOICE_COUNT - 1})`,
  }
}

// 1問分を確かめ、おかしい所の説明を配列で返す(問題がなければ空の配列)
export function validateQuestion(value: unknown): string[] {
  if (!isObject(value)) return ['問題の形になっていません']
  const errors: string[] = []

  if (typeof value.text !== 'string' || value.text.trim() === '') {
    errors.push('問題文が空です')
  }

  const choices = value.choices
  if (!Array.isArray(choices) || choices.length !== CHOICE_COUNT) {
    errors.push(`選択肢は${CHOICE_COUNT}つ必要です`)
  } else {
    choices.forEach((choice, i) => {
      if (typeof choice !== 'string' || choice.trim() === '') {
        errors.push(`${i + 1}番目の選択肢が空です`)
      }
    })
    // 重なりは、空でない選択肢どうしで確かめる(空欄はすでに上で知らせている)
    const filled = choices
      .filter((c): c is string => typeof c === 'string' && c.trim() !== '')
      .map((c) => c.trim())
    if (new Set(filled).size !== filled.length) {
      errors.push('同じ選択肢が2つ以上あります')
    }
  }

  const answer = resolveAnswer(value)
  if (answer.error !== undefined) errors.push(answer.error)

  const previewLength = value.previewLength
  if (
    previewLength !== undefined &&
    (typeof previewLength !== 'number' ||
      !Number.isInteger(previewLength) ||
      previewLength < 1)
  ) {
    errors.push('見せる文字数は1以上の整数にしてください')
  }

  if (value.explanation !== undefined && typeof value.explanation !== 'string') {
    errors.push('解説は文字にしてください')
  }

  if (value.source !== undefined && typeof value.source !== 'string') {
    errors.push('出典は文字にしてください')
  }

  if (value.modified !== undefined && typeof value.modified !== 'boolean') {
    errors.push('modified(改変したか)は true か false にしてください')
  }

  if (value.modification !== undefined && typeof value.modification !== 'string') {
    errors.push('改変の内容は文字にしてください')
  }

  if (value.id !== undefined && typeof value.id !== 'string') {
    errors.push('id は文字にしてください')
  }

  return errors
}

// 問題ファイルの中身(JSON.parse した値)を確かめ、使える形の問題の配列にする
// errors が空でなければ、ファイルのどこかがおかしい
export function parseQuestions(data: unknown): {
  questions: Question[]
  errors: string[]
} {
  if (!Array.isArray(data)) {
    return { questions: [], errors: ['問題の一覧([ ... ] の形)になっていません'] }
  }
  const questions: Question[] = []
  const errors: string[] = []
  data.forEach((item, i) => {
    const itemErrors = validateQuestion(item)
    if (itemErrors.length > 0) {
      for (const e of itemErrors) errors.push(`${i + 1}問目: ${e}`)
      return
    }
    const q = item as Record<string, unknown>
    // 知っている項目だけを取り出す。id がなければ番号から作る
    const question: Question = {
      id: typeof q.id === 'string' && q.id !== '' ? q.id : `q-${i + 1}`,
      text: (q.text as string).trim(),
      choices: (q.choices as string[]).map((c) => c.trim()),
      answerIndex: resolveAnswer(q).index as number,
    }
    if (q.previewLength !== undefined) question.previewLength = q.previewLength as number
    if (typeof q.explanation === 'string' && q.explanation.trim() !== '') {
      question.explanation = q.explanation.trim()
    }
    if (typeof q.source === 'string' && q.source.trim() !== '') {
      question.source = q.source.trim()
    }
    // 改変の内容があれば、改変ありにそろえる
    const modification = typeof q.modification === 'string' ? q.modification.trim() : ''
    if (modification !== '') question.modification = modification
    if (q.modified === true || modification !== '') question.modified = true
    questions.push(question)
  })
  return { questions, errors }
}

// 問題をファイルに書き出す形にする
// (ゲームが付ける印 choicesShuffled などは書き出さない)
export function toFileQuestion(question: Question): Record<string, unknown> {
  const out: Record<string, unknown> = {
    id: question.id,
    text: question.text,
    choices: question.choices,
    answerCheck: makeAnswerCheck(
      question.id,
      question.choices[question.answerIndex],
    ),
  }
  if (question.previewLength !== undefined) out.previewLength = question.previewLength
  if (question.explanation !== undefined) out.explanation = question.explanation
  if (question.source !== undefined) out.source = question.source
  if (question.modified === true) out.modified = true
  if (question.modification !== undefined) out.modification = question.modification
  return out
}

// ---------- ジャンル一覧(public/questions/genres.json) ----------

// genres.json に書くジャンル(問題ファイルがあるもの)
export type GenreEntry = {
  id: string
  name: string
  description: string
  file: string // public/questions/ の中のファイル名(拡張子なし)
}

// プログラム側で使っている id(ジャンルの id には使えない)
export const RESERVED_GENRE_IDS = ['genres', 'arithmetic', 'editor', 'file']

// ジャンルの id・ファイル名に使える形か(半角の小文字英数字と -)
export function isValidGenreId(id: string): boolean {
  return /^[a-z0-9-]+$/.test(id) && !RESERVED_GENRE_IDS.includes(id)
}

// ジャンル一覧の編集内容(開発用)。oldId は編集前の id
export type GenreUpdate = {
  oldId: string
  id: string
  name: string
  description: string
}

// ジャンル一覧の編集内容を確かめる(並び順は updates の順)
// current は今の genres.json の中身。追加・削除はせず、同じジャンルが全部そろっている必要がある
export function validateGenreUpdates(
  current: GenreEntry[],
  updates: GenreUpdate[],
): string[] {
  const currentIds = current.map((g) => g.id).sort()
  const oldIds = updates.map((u) => u.oldId).sort()
  if (JSON.stringify(currentIds) !== JSON.stringify(oldIds)) {
    return ['ジャンル一覧が変わっています。問題エディタを開き直してください']
  }
  const errors: string[] = []
  updates.forEach((u, i) => {
    if (!isValidGenreId(u.id)) {
      errors.push(`${i + 1}番目: id は半角の小文字英数字と - にしてください`)
    }
    if (u.name.trim() === '') {
      errors.push(`${i + 1}番目: 名前が空です`)
    }
  })
  const ids = updates.map((u) => u.id)
  const duplicated = ids.filter((id, i) => ids.indexOf(id) !== i)
  if (duplicated.length > 0) {
    errors.push(`id が重なっています: ${[...new Set(duplicated)].join(', ')}`)
  }
  return errors
}

// genres.json の中身を確かめる
export function parseGenreList(data: unknown): {
  genres: GenreEntry[]
  errors: string[]
} {
  if (!Array.isArray(data)) {
    return { genres: [], errors: ['ジャンルの一覧([ ... ] の形)になっていません'] }
  }
  const genres: GenreEntry[] = []
  const errors: string[] = []
  data.forEach((item, i) => {
    if (
      !isObject(item) ||
      typeof item.id !== 'string' ||
      typeof item.name !== 'string' ||
      typeof item.description !== 'string' ||
      typeof item.file !== 'string' ||
      !isValidGenreId(item.id) ||
      !isValidGenreId(item.file)
    ) {
      errors.push(`${i + 1}番目のジャンルの形が正しくありません`)
      return
    }
    genres.push({
      id: item.id,
      name: item.name,
      description: item.description,
      file: item.file,
    })
  })
  return { genres, errors }
}
