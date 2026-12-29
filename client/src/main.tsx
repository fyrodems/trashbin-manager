import React from 'react'
import ReactDOM from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { ApolloProvider } from '@apollo/client'
import { AuthProvider } from './auth/authProvider'
import { client } from './graphql/client'
import '@fontsource-variable/inter'
import './index.scss'
import { router } from './routes'

// Back/forward cache may restore a previous role's entire JavaScript heap.
window.addEventListener('pagehide', event => {
  if (event.persisted) document.documentElement.style.visibility = 'hidden'
})
window.addEventListener('pageshow', event => {
  if (event.persisted) window.location.reload()
})

ReactDOM.createRoot(document.querySelector('#root')!).render(
  <React.StrictMode>
    <ApolloProvider client={client}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </ApolloProvider>
  </React.StrictMode>
)
