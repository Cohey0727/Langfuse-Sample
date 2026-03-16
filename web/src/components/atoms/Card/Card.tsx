import { HTMLAttributes } from 'react'
import { clsx } from 'clsx'
import styles from './Card.css'

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padding?: 'none' | 'sm' | 'md' | 'lg'
  elevated?: boolean
}

export const Card = ({ padding = 'md', elevated = false, className, ...props }: CardProps) => {
  return (
    <div
      className={clsx(styles.root, styles.padding[padding], elevated && styles.elevated, className)}
      {...props}
    />
  )
}
