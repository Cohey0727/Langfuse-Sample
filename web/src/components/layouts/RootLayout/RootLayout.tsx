import { type ReactNode } from 'react'
import { Link } from 'wouter'
import { Row, Col } from '@components/atoms'
import styles from './RootLayout.css'

interface RootLayoutProps {
  readonly children: ReactNode
}

export const RootLayout = ({ children }: RootLayoutProps) => {
  return (
    <div className={styles.root}>
      <header className={styles.header}>
        <Link href="/" className={styles.headerLink}>
          <span className={styles.logo}>
            Stock Research <span className={styles.logoAccent}>AI</span>
          </span>
        </Link>
      </header>
      <main className={styles.main}>{children}</main>
    </div>
  )
}
