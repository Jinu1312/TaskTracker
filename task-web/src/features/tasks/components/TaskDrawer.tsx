import { useRef, useState } from 'react'
import { Modal } from '../../../components/Modal'
import { useToast } from '../../../lib/toast'
import type { Task, TaskInput } from '../types'
import { TaskForm } from './TaskForm'

interface Props {
  /** The task to edit; leave out to add a new one. */
  task?: Task
  onSave: (input: TaskInput) => Promise<void>
  onClosed: () => void
}

export function TaskDrawer({ task, onSave, onClosed }: Props) {
  const showToast = useToast()
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const saved = useRef(false)

  async function handleSave(input: TaskInput, close: () => void) {
    setSaving(true)
    setSaveError('')
    try {
      await onSave(input)
      saved.current = true
      close()
    } catch (error) {
      setSaveError((error as Error).message)
      showToast('error', "Your task wasn't saved")
    } finally {
      setSaving(false)
    }
  }

  // Announced after closing: screen readers ignore the page while the drawer is open.
  function handleClosed() {
    if (saved.current) showToast('success', task ? 'Task updated' : 'Task added')
    onClosed()
  }

  return (
    <Modal title={task ? 'Edit Task' : 'Add Task'} variant="drawer" busy={saving} onClosed={handleClosed}>
      {(close) => (
        <TaskForm
          task={task}
          saving={saving}
          saveError={saveError}
          onSave={(input) => handleSave(input, close)}
          onCancel={close}
        />
      )}
    </Modal>
  )
}
