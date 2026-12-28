import type { Task, TaskStatus } from '../types'

interface Props {
  task: Task
  onStatusChange: (id: string, status: TaskStatus) => void
}

export function TaskItem({ task, onStatusChange }: Props) {
  return (
    <li className="task">
      <span>{task.description}</span>
      <select
        value={task.status}
        onChange={(event) => onStatusChange(task.id, event.target.value as TaskStatus)}
      >
        <option value="todo">To do</option>
        <option value="in-progress">In progress</option>
        <option value="done">Done</option>
      </select>
    </li>
  )
}
