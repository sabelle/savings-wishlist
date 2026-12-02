import Bookmark from 'lucide-react/icons/bookmark'

export default function HomePage() {
  return (
    <>
      <h1 className="page-title wishlist-title">My <em>wishlist</em></h1>
      <div className="wishlist-empty">
        <Bookmark size={19} strokeWidth={1.7} aria-hidden="true" />
        <p>No saved items yet.</p>
      </div>
    </>
  )
}
