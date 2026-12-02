import AccountMenu from './AccountMenu.jsx'
import Wordmark from './Wordmark.jsx'

export default function Navbar({ isAccount, onSignOut }) {
  return (
    <nav className="site-nav" aria-label="Main navigation">
      <div className="site-nav-inner">
        <div className="site-nav-group">
          <Wordmark />
          <div className="site-nav-links">
            <a
              href="/"
              className="site-nav-link"
              aria-current={isAccount ? undefined : 'page'}
            >
              Home
            </a>
          </div>
        </div>
        <AccountMenu isAccount={isAccount} onSignOut={onSignOut} />
      </div>
    </nav>
  )
}
