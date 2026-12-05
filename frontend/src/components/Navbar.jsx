import { NavLink } from 'react-router'
import AccountMenu from './AccountMenu.jsx'
import Wordmark from './Wordmark.jsx'

export default function Navbar({ onSignOut }) {
  return (
    <nav className="site-nav" aria-label="Main navigation">
      <div className="site-nav-inner">
        <div className="site-nav-group">
          <Wordmark />
          <div className="site-nav-links">
            <NavLink to="/" end className="site-nav-link">Wishlist</NavLink>
            <NavLink to="/summary" className="site-nav-link">Summary</NavLink>
            <NavLink to="/history" className="site-nav-link">History</NavLink>
          </div>
        </div>
        <AccountMenu onSignOut={onSignOut} />
      </div>
    </nav>
  )
}
