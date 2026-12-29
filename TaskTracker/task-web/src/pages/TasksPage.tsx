import { TaskForm } from '../features/tasks/components/TaskForm'
import { TaskList } from '../features/tasks/components/TaskList'
import { useTasks } from '../features/tasks/hooks/useTasks'

export function TasksPage() {
  const { tasks, loading, error, addTask, changeStatus, deleteTask } = useTasks()

  return (
    <main>
      <h1>Task Tracker</h1>
      <TaskForm onAdd={addTask} />
      {error && <p role="alert">{error}</p>}
      {loading ? (
        <p>Loading...</p>
      ) : (
        <TaskList tasks={tasks} onStatusChange={changeStatus} onDelete={deleteTask} />
      )}
    </main>
  )
}
