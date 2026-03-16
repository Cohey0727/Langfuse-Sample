import { TextareaHTMLAttributes } from 'react'
import { clsx } from 'clsx'
import styles from './Textarea.css'

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
}

export const Textarea = ({ label, className, id, ...props }: TextareaProps) => {
  return (
    <div>
      {label && (
        <label htmlFor={id} className={styles.label}>
          {label}
        </label>
      )}
      <textarea id={id} className={clsx(styles.root, className)} {...props} />
    </div>
  )
}
