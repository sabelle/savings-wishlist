import { Avatar } from '@astryxdesign/core/Avatar'
import { DropdownMenu, DropdownMenuItem } from '@astryxdesign/core/DropdownMenu'
import { LinkProvider } from '@astryxdesign/core/Link'
import LogOut from 'lucide-react/icons/log-out'
import Tags from 'lucide-react/icons/tags'
import UserRound from 'lucide-react/icons/user-round'
import { useState } from 'react'
import { NavLink } from 'react-router'

function MenuLink({ href, ...props }) {
  return <NavLink {...props} to={href} end />
}

export default function AccountMenu({ onSignOut }) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  async function handleSignOut() {
    if (pending) return

    setPending(true)
    setError('')

    try {
      await onSignOut()
    } catch (error) {
      setError(error.message)
    } finally {
      setPending(false)
    }
  }

  return (
    <LinkProvider component={MenuLink}>
      <DropdownMenu
        alignment="end"
        menuWidth={192}
        renderTrigger={(triggerProps) => (
          <Avatar {...triggerProps} size={40} alt="Account options" tooltip={false} className="account-trigger" />
        )}
        footer={error ? <p className="account-menu-error" role="alert">{error}</p> : undefined}
      >
        <DropdownMenuItem
          href="/account"
          label="My account"
          icon={<UserRound size={16} aria-hidden="true" />}
        />
        <DropdownMenuItem
          href="/categories"
          label="Manage categories"
          icon={<Tags size={16} aria-hidden="true" />}
        />
        <DropdownMenuItem
          label={pending ? 'Signing out…' : 'Sign out'}
          icon={<LogOut size={16} aria-hidden="true" />}
          variant="destructive"
          onClick={handleSignOut}
          hasCloseOnSelect={false}
          aria-busy={pending || undefined}
        />
      </DropdownMenu>
    </LinkProvider>
  )
}
