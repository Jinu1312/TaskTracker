import { useState } from 'react'

export function TaskForm({ onAdd }: { onAdd: (description: string) => void }) {
  const [text, setText] = useState('')

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        if (!text.trim()) return
        onAdd(text.trim())
        setText('')
      }}
    >
      <input
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="New task"
      />
      <button type="submit">Add</button>
    </form>
  )
}
