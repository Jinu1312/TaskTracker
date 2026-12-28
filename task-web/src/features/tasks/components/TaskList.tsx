import type { Task, TaskStatus } from '../types'
import { TaskItem } from './TaskItem'

interface Props {
  tasks: Task[]
  onStatusChange: (id: string, status: TaskStatus) => void
}

export function TaskList({ tasks, onStatusChange }: Props) {
  return (
    <ul>
      {tasks.map((task) => (
        <TaskItem key={task.id} task={task} onStatusChange={onStatusChange} />
      ))}
    </ul>
  )
}
