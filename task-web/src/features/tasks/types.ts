export type TaskStatus = 'todo' | 'in-progress' | 'done'
export type TaskPriority = 'low' | 'medium' | 'high'


export interface Task {
    id: string,
    description: string,
    status: TaskStatus,
    priority: TaskPriority,
    /** ISO 8601 date-time in UTC. */
    dueDate: string | null,
}

export type TaskInput = Pick<Task, 'description' | 'status' | 'priority' | 'dueDate'>
