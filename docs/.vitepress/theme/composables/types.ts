export type Domain = 'cloud-concepts' | 'architecture-services' | 'management-governance'
export type QType = 'single' | 'multi' | 'yesno' | 'match' | 'hotspot'

interface Base {
  id: string
  domain: Domain
  topic: string
  type: QType
  stem: string
  explanation: string
  breakdown?: Record<string, string>
  trap?: string
  noteLink: string
  difficulty: 1 | 2 | 3
  source: 'seed' | 'notes' | 'coach'
  /** 'exam' = held back from Drill until it has appeared in a mock exam (measures transfer to unseen questions). */
  pool?: 'exam'
  /** 'deep' = more detail than the AZ-900 skills outline is likely to test. Left out of Exam sprint, mocks and the last-minute sheet. */
  scope?: 'deep'
}
export interface SingleQ extends Base { type: 'single'; options: string[]; answer: number }
export interface MultiQ extends Base { type: 'multi'; options: string[]; answer: number[] }
export interface YesNoQ extends Base { type: 'yesno'; statements: string[]; answer: boolean[] }
export interface MatchQ extends Base { type: 'match'; items: string[]; options: string[]; answer: number[] }
export interface HotspotQ extends Base { type: 'hotspot'; blanks: string[][]; answer: number[] }
export type Question = SingleQ | MultiQ | YesNoQ | MatchQ | HotspotQ

/** What the user picked. Shape depends on type:
 *  single → number | null, multi → number[], yesno → (boolean|null)[], match/hotspot → (number|null)[] */
export type Response = number | null | number[] | (boolean | null)[] | (number | null)[]

export type Confidence = 'sure' | 'unsure' | 'guess'
