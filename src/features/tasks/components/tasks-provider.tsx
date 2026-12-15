import React, { useRef, useState } from 'react'
import useDialogState from '@/hooks/use-dialog-state'
import { type Task } from '../data/schema'
import { tasks as initialTasks } from '../data/tasks'

type TasksDialogType = 'create' | 'update' | 'delete' | 'import'

type TaskDraft = Pick<Task, 'title' | 'status' | 'label' | 'priority'>

type TasksContextType = {
  tasks: Task[]
  createTask: (draft: TaskDraft) => void
  updateTask: (id: string, draft: TaskDraft) => void
  duplicateTask: (task: Task) => void
  toggleFavoriteTask: (id: string) => void
  updateTaskLabel: (id: string, label: string) => void
  deleteTask: (id: string) => void
  deleteTasksByIds: (ids: string[]) => void
  bulkUpdateStatus: (ids: string[], status: string) => void
  bulkUpdatePriority: (ids: string[], priority: string) => void
  importTasks: (fileName: string) => void
  open: TasksDialogType | null
  setOpen: (str: TasksDialogType | null) => void
  currentRow: Task | null
  setCurrentRow: React.Dispatch<React.SetStateAction<Task | null>>
}

const TasksContext = React.createContext<TasksContextType | null>(null)

export function TasksProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks)
  const [open, setOpen] = useDialogState<TasksDialogType>(null)
  const [currentRow, setCurrentRow] = useState<Task | null>(null)
  const seqRef = useRef(9000)

  const createTask = (draft: TaskDraft) => {
    seqRef.current += 1
    setTasks((prev) => [{ id: `TASK-${seqRef.current}`, ...draft }, ...prev])
  }

  const updateTask = (id: string, draft: TaskDraft) => {
    setTasks((prev) =>
      prev.map((row) => (row.id === id ? { ...row, ...draft } : row))
    )
  }

  const duplicateTask = (task: Task) => {
    seqRef.current += 1
    setTasks((prev) => [
      {
        ...task,
        id: `TASK-${seqRef.current}`,
        title: `${task.title} (Copy)`,
      },
      ...prev,
    ])
  }

  const toggleFavoriteTask = (id: string) => {
    setTasks((prev) =>
      prev.map((row) =>
        row.id === id ? { ...row, favorite: !row.favorite } : row
      )
    )
  }

  const updateTaskLabel = (id: string, label: string) => {
    setTasks((prev) =>
      prev.map((row) => (row.id === id ? { ...row, label } : row))
    )
  }

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((row) => row.id !== id))
  }

  const deleteTasksByIds = (ids: string[]) => {
    const idSet = new Set(ids)
    setTasks((prev) => prev.filter((row) => !idSet.has(row.id)))
  }

  const bulkUpdateStatus = (ids: string[], status: string) => {
    const idSet = new Set(ids)
    setTasks((prev) =>
      prev.map((row) => (idSet.has(row.id) ? { ...row, status } : row))
    )
  }

  const bulkUpdatePriority = (ids: string[], priority: string) => {
    const idSet = new Set(ids)
    setTasks((prev) =>
      prev.map((row) => (idSet.has(row.id) ? { ...row, priority } : row))
    )
  }

  const importTasks = (fileName: string) => {
    seqRef.current += 1
    setTasks((prev) => [
      {
        id: `TASK-${seqRef.current}`,
        title: `Imported task batch (${fileName})`,
        status: 'todo',
        label: 'documentation',
        priority: 'medium',
      },
      ...prev,
    ])
  }

  return (
    <TasksContext
      value={{
        tasks,
        createTask,
        updateTask,
        duplicateTask,
        toggleFavoriteTask,
        updateTaskLabel,
        deleteTask,
        deleteTasksByIds,
        bulkUpdateStatus,
        bulkUpdatePriority,
        importTasks,
        open,
        setOpen,
        currentRow,
        setCurrentRow,
      }}
    >
      {children}
    </TasksContext>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useTasks = () => {
  const tasksContext = React.useContext(TasksContext)

  if (!tasksContext) {
    throw new Error('useTasks has to be used within <TasksContext>')
  }

  return tasksContext
}
