import React, { useRef, useState } from 'react'
import useDialogState from '@/hooks/use-dialog-state'
import { type User } from '../data/schema'
import { users as initialUsers } from '../data/users'

type UsersDialogType = 'invite' | 'add' | 'edit' | 'delete'

type UserDraft = Pick<
  User,
  'firstName' | 'lastName' | 'username' | 'email' | 'phoneNumber' | 'role'
> & {
  status: User['status']
  plan: NonNullable<User['plan']>
  country: string
}

type UserInviteDraft = {
  email: string
  role: string
  desc?: string
}

type UsersContextType = {
  users: User[]
  addUser: (draft: UserDraft) => void
  updateUser: (id: string, draft: UserDraft) => void
  inviteUser: (draft: UserInviteDraft) => void
  deleteUser: (id: string) => void
  deleteUsersByIds: (ids: string[]) => void
  bulkUpdateStatus: (ids: string[], status: User['status']) => void
  bulkInviteUsers: (ids: string[]) => void
  open: UsersDialogType | null
  setOpen: (str: UsersDialogType | null) => void
  currentRow: User | null
  setCurrentRow: React.Dispatch<React.SetStateAction<User | null>>
}

const UsersContext = React.createContext<UsersContextType | null>(null)

export function UsersProvider({ children }: { children: React.ReactNode }) {
  const [users, setUsers] = useState<User[]>(initialUsers)
  const [open, setOpen] = useDialogState<UsersDialogType>(null)
  const [currentRow, setCurrentRow] = useState<User | null>(null)
  const seqRef = useRef(1000)

  const addUser = (draft: UserDraft) => {
    seqRef.current += 1
    const now = new Date()
    const created: User = {
      id: `usr-${seqRef.current}`,
      ...draft,
      createdAt: now,
      updatedAt: now,
    }
    setUsers((prev) => [created, ...prev])
  }

  const updateUser = (id: string, draft: UserDraft) => {
    const now = new Date()
    setUsers((prev) =>
      prev.map((row) =>
        row.id === id ? { ...row, ...draft, updatedAt: now } : row
      )
    )
  }

  const inviteUser = (draft: UserInviteDraft) => {
    seqRef.current += 1
    const now = new Date()
    const localPart = draft.email.split('@')[0] || `member_${seqRef.current}`
    const parts = localPart.split(/[._-]+/).filter(Boolean)
    const capitalize = (val: string) =>
      val.charAt(0).toUpperCase() + val.slice(1)
    const firstName = capitalize(parts[0] ?? 'Invited')
    const lastName = capitalize(parts[1] ?? 'Member')
    const invited: User = {
      id: `usr-${seqRef.current}`,
      firstName,
      lastName,
      username: localPart.toLowerCase(),
      email: draft.email,
      phoneNumber: '+1-000-000-0000',
      status: 'invited',
      role: draft.role as User['role'],
      plan: 'Basic',
      country: 'United States',
      createdAt: now,
      updatedAt: now,
    }
    setUsers((prev) => [invited, ...prev])
  }

  const deleteUser = (id: string) => {
    setUsers((prev) => prev.filter((row) => row.id !== id))
  }

  const deleteUsersByIds = (ids: string[]) => {
    const idSet = new Set(ids)
    setUsers((prev) => prev.filter((row) => !idSet.has(row.id)))
  }

  const bulkUpdateStatus = (ids: string[], status: User['status']) => {
    const idSet = new Set(ids)
    const now = new Date()
    setUsers((prev) =>
      prev.map((row) =>
        idSet.has(row.id) ? { ...row, status, updatedAt: now } : row
      )
    )
  }

  const bulkInviteUsers = (ids: string[]) => {
    bulkUpdateStatus(ids, 'invited')
  }

  return (
    <UsersContext
      value={{
        users,
        addUser,
        updateUser,
        inviteUser,
        deleteUser,
        deleteUsersByIds,
        bulkUpdateStatus,
        bulkInviteUsers,
        open,
        setOpen,
        currentRow,
        setCurrentRow,
      }}
    >
      {children}
    </UsersContext>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useUsers = () => {
  const usersContext = React.useContext(UsersContext)

  if (!usersContext) {
    throw new Error('useUsers has to be used within <UsersContext>')
  }

  return usersContext
}
