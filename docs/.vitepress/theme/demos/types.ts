/** Data model for <PortalDemo>: a portal-style "create resource" walkthrough with exam notes per field. */
export interface DemoExam {
  /** Exam explanation (supports **bold** and `code`). */
  text: string
  /** Link into the notes, e.g. /notes/2-architecture-services/compute#availability-sets */
  link?: string
  linkText?: string
}
export interface DemoField {
  label: string
  value: string
  kind?: 'select' | 'text' | 'radio' | 'check' | 'info'
  options?: string[]
  checked?: boolean
  /** Small grey helper text under the control, like the portal shows */
  help?: string
  exam?: DemoExam
}
export interface DemoSection { title: string; intro?: string; fields: DemoField[] }
export interface DemoTab { name: string; intro?: string; sections: DemoSection[] }
export interface DemoResource {
  icon: string
  name: string
  type: string
  note: string
  /** Removed when only the main resource (e.g. the VM) is deleted */
  goesWithMain: boolean
  /** Is it the main resource itself? */
  main?: boolean
}
export interface Demo {
  id: string
  title: string
  breadcrumb: string[]
  intro: string
  tabs: DemoTab[]
  /** Label of the final button (default "Create") */
  createLabel?: string
  /** Line shown while "deploying" (default: Azure Resource Manager is creating the resources) */
  deployNote?: string
  /** ARM demos: the resource group + resources created, and the delete experiment */
  resourceGroup?: string
  resources?: DemoResource[]
  deleteMainLabel?: string
  afterDeleteMain?: string
  afterDeleteRg?: string
  /** Non-ARM demos (Entra users, groups, policies): what you get after clicking Create */
  result?: { icon: string; title: string; text: string }
}
