export type TodoId = string

export type TodoItem = {
  id: TodoId
  title: string
  completed: boolean
  createdAt: number
  updatedAt: number
  dueDate: string
}
