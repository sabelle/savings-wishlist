export default function AccountPage({ user }) {
  return (
    <>
      <h1 className="page-title">My account</h1>
      <dl className="account-details">
        <dt>Email address</dt>
        <dd>{user.email}</dd>
      </dl>
    </>
  )
}
