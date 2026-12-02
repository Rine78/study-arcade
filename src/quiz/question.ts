export type Question = {
  id: string
  text: string
  choices: string[]
  answerIndex: number
  explanation?: string
}

export const sampleQuestions: Question[] = [
  {
    id: 'sample-001',
    text: '2の10乗はいくつ？',
    choices: ['512', '1000', '1024', '2048'],
    answerIndex: 2,
  },
  {
    id: 'sample-002',
    text: '構造が単純で高集積化に適しているため、主に主記憶装置などに用いられている揮発性のメモリをなんという？',
    choices: ['ROM', 'SRAM', 'DRAM', 'BOM'],
    answerIndex: 2,
  },
  {
    id: 'sample-003',
    text: '高速だが構造が複雑で高集積化が難しく、主にキャッシュメモリなどに用いられている揮発性のメモリをなんという？',
    choices: ['ROM', 'SRAM', 'DRAM', 'BOM'],
    answerIndex: 1,
  },
  {
    id: 'sample-004',
    text: '本来は読み出し専用で、主にBIOSやファームウェアの保存に用いられている不揮発性のメモリをなんという？',
    choices: ['ROM', 'SRAM', 'DRAM', 'BOM'],
    answerIndex: 0,
  },
]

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
