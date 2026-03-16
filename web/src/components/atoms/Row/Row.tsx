import { ElementType, ComponentPropsWithoutRef } from 'react'
import { clsx } from 'clsx'
import styles from './Row.css'

interface RowOwnProps<T extends ElementType = 'div'> {
  as?: T
  align?: 'start' | 'center' | 'end' | 'stretch'
  justify?: 'start' | 'center' | 'end' | 'space-between' | 'space-around'
  gap?: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl'
  wrap?: boolean
}

export type RowProps<T extends ElementType = 'div'> = RowOwnProps<T> &
  Omit<ComponentPropsWithoutRef<T>, keyof RowOwnProps<T>>

export const Row = <T extends ElementType = 'div'>({
  as,
  align = 'start',
  justify = 'start',
  gap = 'none',
  wrap = false,
  className,
  ...props
}: RowProps<T>) => {
  const Component = as ?? 'div'

  return (
    <Component
      className={clsx(
        styles.root,
        styles.align[align],
        styles.justify[justify],
        styles.gap[gap],
        wrap && styles.wrap,
        className,
      )}
      {...props}
    />
  )
}
