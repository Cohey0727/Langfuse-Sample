import { ElementType, ComponentPropsWithoutRef } from 'react'
import { clsx } from 'clsx'
import styles from './Col.css'

interface ColOwnProps<T extends ElementType = 'div'> {
  as?: T
  align?: 'start' | 'center' | 'end' | 'stretch'
  justify?: 'start' | 'center' | 'end' | 'space-between' | 'space-around'
  gap?: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl'
}

export type ColProps<T extends ElementType = 'div'> = ColOwnProps<T> &
  Omit<ComponentPropsWithoutRef<T>, keyof ColOwnProps<T>>

export const Col = <T extends ElementType = 'div'>({
  as,
  align = 'stretch',
  justify = 'start',
  gap = 'none',
  className,
  ...props
}: ColProps<T>) => {
  const Component = as ?? 'div'

  return (
    <Component
      className={clsx(
        styles.root,
        styles.align[align],
        styles.justify[justify],
        styles.gap[gap],
        className,
      )}
      {...props}
    />
  )
}
