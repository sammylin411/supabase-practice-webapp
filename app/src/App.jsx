import { Fragment } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import TodosPage from './pages/TodosPage.jsx'
import SignInPage from './pages/SignInPage.jsx'
import SignUpPage from './pages/SignUpPage.jsx'
import { useUser } from './lib/auth.jsx'

// One page per address:
//   /          the todo list (signed-in people only)
//   /signin    sign in
//   /signup    create an account
export default function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <SignedIn>
            <TodosPage />
          </SignedIn>
        }
      />
      <Route
        path="/signin"
        element={
          <SignedOut>
            <SignInPage />
          </SignedOut>
        }
      />
      <Route
        path="/signup"
        element={
          <SignedOut>
            <SignUpPage />
          </SignedOut>
        }
      />
    </Routes>
  )
}

// Nobody sees the list until Supabase says who is signed in.
function SignedIn({ children }) {
  const user = useUser()
  if (user === undefined) return <Loading />
  if (user === null) return <Navigate to="/signin" replace />
  // A new key makes the page start fresh when a different person signs in.
  return <Fragment key={user.id}>{children}</Fragment>
}

// People who are already signed in have no use for the sign-in pages.
function SignedOut({ children }) {
  const user = useUser()
  if (user === undefined) return <Loading />
  if (user) return <Navigate to="/" replace />
  return children
}

function Loading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100">
      <p className="text-slate-500">One moment…</p>
    </main>
  )
}
