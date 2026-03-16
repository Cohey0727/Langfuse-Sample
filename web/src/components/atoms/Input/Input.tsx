import { InputHTMLAttributes } from 'react'
import { clsx } from 'clsx'
import styles from './Input.css'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
}

export const Input = ({ label, className, id, ...props }: InputProps) => {
  return (
    <div>
      {label && (
        <label htmlFor={id} className={styles.label}>
          {label}
        </label>
      )}
      <input id={id} className={clsx(styles.root, className)} {...props} />
    </div>
  )
}
