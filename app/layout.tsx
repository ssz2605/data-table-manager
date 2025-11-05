import './globals.css'
import { ReactNode } from 'react'
import { Provider } from 'react-redux'
import { CssBaseline } from '@mui/material'
import { store } from '../src/store'

export const metadata = {
  title: 'Dynamic Data Table Manager',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Provider store={store}>
          <CssBaseline />
          {children}
        </Provider>
      </body>
    </html>
  )
}
