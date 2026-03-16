import { InputHTMLAttributes } from 'react'
import { clsx } from 'clsx'
import { Row } from '../Row'
import styles from './Slider.css'

export interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string
  showValue?: boolean
}

export const Slider = ({
  label,
  showValue = true,
  className,
  id,
  value,
  ...props
}: SliderProps) => {
  return (
    <div>
      {label && (
        <Row justify="space-between" align="center">
          <label htmlFor={id} className={styles.label}>
            {label}
          </label>
          {showValue && <span className={styles.value}>{value}</span>}
        </Row>
      )}
      <input
        id={id}
        type="range"
        value={value}
        className={clsx(styles.root, className)}
        {...props}
      />
    </div>
  )
}
