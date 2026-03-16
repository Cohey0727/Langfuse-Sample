import { HTMLAttributes } from 'react'
import { clsx } from 'clsx'
import styles from './Badge.css'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  status?: 'pending' | 'active' | 'completed' | 'error'
}

export const Badge = ({ status = 'pending', className, children, ...props }: BadgeProps) => {
  return (
    <span
      className={clsx(
        styles.root,
        styles.status[status],
        status === 'active' && styles.activeShimmer,
        className,
      )}
      {...props}
    >
      {status === 'active' && <span className={styles.icon}>&#9679;</span>}
      {status === 'completed' && <span className={styles.icon}>&#10003;</span>}
      {children}
    </span>
  )
}
