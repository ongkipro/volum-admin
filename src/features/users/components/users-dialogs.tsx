import { type User } from '../data/schema'
import { UsersActionDialog } from './users-action-dialog'
import { UsersDeleteDialog } from './users-delete-dialog'
import { UsersInviteDialog } from './users-invite-dialog'
import { useUsers } from './users-provider'

export function UsersDialogs() {
  const {
    open,
    setOpen,
    currentRow,
    setCurrentRow,
    addUser,
    updateUser,
    inviteUser,
    deleteUser,
  } = useUsers()
  return (
    <>
      <UsersActionDialog
        key='user-add'
        open={open === 'add'}
        onOpenChange={() => setOpen('add')}
        onSave={(values) =>
          addUser({
            firstName: values.firstName,
            lastName: values.lastName,
            username: values.username,
            email: values.email,
            phoneNumber: values.phoneNumber,
            role: values.role as User['role'],
            status: values.status,
            plan: values.plan,
            country: values.country,
          })
        }
      />

      <UsersInviteDialog
        key='user-invite'
        open={open === 'invite'}
        onOpenChange={() => setOpen('invite')}
        onInvite={(values) => inviteUser(values)}
      />

      {currentRow && (
        <>
          <UsersActionDialog
            key={`user-edit-${currentRow.id}`}
            open={open === 'edit'}
            onOpenChange={() => {
              setOpen('edit')
              setTimeout(() => {
                setCurrentRow(null)
              }, 500)
            }}
            currentRow={currentRow}
            onSave={(values) =>
              updateUser(currentRow.id, {
                firstName: values.firstName,
                lastName: values.lastName,
                username: values.username,
                email: values.email,
                phoneNumber: values.phoneNumber,
                role: values.role as User['role'],
                status: values.status,
                plan: values.plan,
                country: values.country,
              })
            }
          />

          <UsersDeleteDialog
            key={`user-delete-${currentRow.id}`}
            open={open === 'delete'}
            onOpenChange={() => {
              setOpen('delete')
              setTimeout(() => {
                setCurrentRow(null)
              }, 500)
            }}
            currentRow={currentRow}
            onDelete={(user) => deleteUser(user.id)}
          />
        </>
      )}
    </>
  )
}
