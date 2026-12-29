import { CircleAlert, Plus, RotateCw } from 'lucide-react'
import { useState } from 'react'
import { TaskDrawer } from '../features/tasks/components/TaskDrawer'
import { TaskList } from '../features/tasks/components/TaskList'
import { TaskSkeletons } from '../features/tasks/components/TaskSkeletons'
import { useTasks } from '../features/tasks/hooks/useTasks'
import type { Task, TaskStatus } from '../features/tasks/types'
import { useToast } from '../lib/toast'
import '../features/tasks/tasks.css'

export function TasksPage() {
  const { tasks, loading, loadError, retryLoad, addTask, updateTask, changeStatus, deleteTask } = useTasks()
  const showToast = useToast()
  const [drawer, setDrawer] = useState<{ task?: Task } | null>(null)
  const editedTask = drawer?.task

  async function withToast(action: Promise<void>, success: string) {
    try {
      await action
      showToast('success', success)
    } catch (error) {
      showToast('error', (error as Error).message)
    }
  }

  return (
    <main className="tasks-page">
      <div className="tasks-heading">
        <h1>My tasks</h1>
        <p>Keep track of what's next, what's moving and what's done.</p>
      </div>

      {loading && <TaskSkeletons />}

      {!loading && loadError && (
        <div className="card task-load-error" role="alert">
          <CircleAlert size={32} />
          <p className="task-load-error-title">Your tasks couldn't be loaded</p>
          <p>{loadError}</p>
          <button onClick={retryLoad}>
            <RotateCw size={18} />
            Try again
          </button>
        </div>
      )}

      {!loading && !loadError && (
        <>
          <TaskList
            tasks={tasks}
            onStatusChange={(id: string, status: TaskStatus) =>
              withToast(changeStatus(id, status), 'Status updated')
            }
            onEdit={(task) => setDrawer({ task })}
            onDelete={(id) => withToast(deleteTask(id), 'Task deleted')}
          />
          <button className="add-task-button" aria-label="Add task" onClick={() => setDrawer({})}>
            <Plus size={28} />
          </button>
        </>
      )}

      {drawer && (
        <TaskDrawer
          task={editedTask}
          onSave={(input) => (editedTask ? updateTask(editedTask.id, input) : addTask(input))}
          onClosed={() => setDrawer(null)}
        />
      )}
    </main>
  )
}
