import { TaskForm } from '../features/tasks/components/TaskForm'
import { TaskList } from '../features/tasks/components/TaskList'
import { useTasks } from '../features/tasks/hooks/useTasks'

export function TasksPage() {
  const { tasks, addTask, changeStatus } = useTasks()

  return (
    <main>
      <h1>Task Tracker</h1>
      <TaskForm onAdd={addTask} />
      <TaskList tasks={tasks} onStatusChange={changeStatus} />
    </main>
  )
}
