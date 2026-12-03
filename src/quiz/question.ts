export type Question = {
  id: string
  text: string
  choices: string[]
  answerIndex: number
  explanation?: string
  // 解答するマスを決める前に見せる、問題文の先頭の文字数(省略したら DEFAULT_PREVIEW_LENGTH)
  previewLength?: number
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
