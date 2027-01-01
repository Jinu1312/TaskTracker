import { useAuth0 } from '@auth0/auth0-react'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { canViewHistory } from '../features/history/utility/history-access'
import { StatsCards } from '../features/tasks/components/StatsCards'
import { TaskDrawer } from '../features/tasks/components/TaskDrawer'
import { TaskList } from '../features/tasks/components/TaskList'
import { TaskSearch } from '../features/tasks/components/TaskSearch'
import { useTaskSearch } from '../features/tasks/hooks/useTaskSearch'
import { useTaskStats } from '../features/tasks/hooks/useTaskStats'
import { useTasks } from '../features/tasks/hooks/useTasks'
import type { Task, TaskStatus } from '../features/tasks/types'
import { NO_FILTERS, type TaskFilters } from '../features/tasks/utility/constants/task-filter.constants'
import { useToast } from '../lib/toast'
import '../features/tasks/tasks.css'

export function TasksPage() {
  const { user } = useAuth0()
  const {
    tasks,
    filters,
    changeFilters,
    searchTerm,
    changeSearchTerm,
    loading,
    loadError,
    retryLoad,
    addTask,
    updateTask,
    changeStatus,
    deleteTask,
  } = useTasks()
  const search = useTaskSearch(changeSearchTerm)
  const taskStats = useTaskStats()
  const showToast = useToast()
  const [drawer, setDrawer] = useState<{ task?: Task } | null>(null)
  const editedTask = drawer?.task

  async function thenRefreshStats(change: Promise<void>) {
    await change
    taskStats.refresh()
  }

  // A card shows its own tasks, so it ends the search instead of waiting behind it.
  function showCardTasks(cardFilters: TaskFilters) {
    search.clear()
    changeFilters(cardFilters)
  }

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

      <StatsCards
        stats={taskStats.stats}
        loading={taskStats.loading}
        error={taskStats.error}
        onRetry={taskStats.refresh}
        // During a search no card's filters apply, so none shows as pressed.
        filters={searchTerm ? NO_FILTERS : filters}
        onFiltersChange={showCardTasks}
      />

      <TaskSearch text={search.text} onTextChange={search.changeText} onClear={search.clear} />

      <TaskList
        tasks={tasks}
        filters={filters}
        searchTerm={searchTerm}
        showHistoryLinks={canViewHistory(user)}
        onFiltersChange={changeFilters}
        loading={loading}
        loadError={loadError}
        onRetry={retryLoad}
        onStatusChange={(id: string, status: TaskStatus) =>
          withToast(thenRefreshStats(changeStatus(id, status)), 'Status updated')
        }
        onEdit={(task) => setDrawer({ task })}
        onDelete={(id) => withToast(thenRefreshStats(deleteTask(id)), 'Task deleted')}
      />
      {!loadError && (
        <button className="add-task-button" aria-label="Add task" onClick={() => setDrawer({})}>
          <Plus size={28} />
        </button>
      )}

      {drawer && (
        <TaskDrawer
          task={editedTask}
          onSave={(input) =>
            thenRefreshStats(editedTask ? updateTask(editedTask.id, input) : addTask(input))
          }
          onClosed={() => setDrawer(null)}
        />
      )}
    </main>
  )
}
