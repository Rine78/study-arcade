export type Question = {
  id: string
  text: string
  choices: string[]
  answerIndex: number
  explanation?: string
}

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

export function previewText(question: Question, length: number): string {
  let text = question.text.slice(0, length)
  if (length < question.text.length) {
    text += '…'
  }
  return text
}
