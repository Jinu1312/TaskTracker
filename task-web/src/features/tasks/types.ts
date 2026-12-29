export type TaskStatus = 'todo' | 'in-progress' | 'done'


export interface Task {
    id: string,
    description: string,
    status: TaskStatus,
}

export type TaskInput = Pick<Task, 'description' | 'status'>
