import { type ReactElement, useState, useRef, useEffect, Fragment, useCallback } from 'react'
import { clsx } from 'clsx'
import styles from './SplitPane.css'

export interface SplitPaneProps {
  readonly children: (ReactElement | false | null | undefined)[]
  readonly direction?: 'row' | 'column'
  readonly defaultSize?: number
  readonly minSize?: number
  readonly maxSize?: number
  readonly onSizeChange?: (sizes: number[]) => void
}

export const SplitPane = ({
  children,
  direction = 'row',
  defaultSize = 400,
  minSize = 200,
  maxSize = Infinity,
  onSizeChange,
}: SplitPaneProps) => {
  const [size, setSize] = useState(defaultSize)
  const [isResizing, setIsResizing] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const panelRefs = useRef<Map<number, HTMLDivElement | null>>(new Map())

  const isRow = direction === 'row'
  const validChildren = children.filter((child): child is ReactElement => Boolean(child))

  const handleMouseDown = useCallback(() => {
    setIsResizing(true)
  }, [])

  useEffect(() => {
    if (!isResizing) return

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return

      const rect = containerRef.current.getBoundingClientRect()
      const newSize = isRow ? e.clientX - rect.left : e.clientY - rect.top
      const clampedSize = Math.max(minSize, Math.min(maxSize, newSize))
      setSize(clampedSize)
    }

    const handleMouseUp = () => {
      setIsResizing(false)

      if (onSizeChange) {
        const sizes = validChildren.map((_, index) => {
          const ref = panelRefs.current.get(index)
          if (!ref) return 0
          return isRow ? ref.offsetWidth : ref.offsetHeight
        })
        onSizeChange(sizes)
      }
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isResizing, isRow, minSize, maxSize, onSizeChange, validChildren])

  const setPanelRef = useCallback((index: number) => (el: HTMLDivElement | null) => {
    panelRefs.current.set(index, el)
  }, [])

  return (
    <div ref={containerRef} className={clsx(styles.container, isRow ? styles.row : styles.column)}>
      {validChildren.map((child, index) => {
        const isFirst = index === 0
        const isLast = index === validChildren.length - 1
        return (
          <Fragment key={index}>
            {isFirst ? (
              <div
                ref={setPanelRef(index)}
                className={styles.panel}
                style={isRow ? { width: `${size}px` } : { height: `${size}px` }}
              >
                {child}
              </div>
            ) : (
              <div ref={setPanelRef(index)} className={styles.panel}>
                {child}
              </div>
            )}
            {!isLast && (
              <div
                className={clsx(
                  styles.handle,
                  isRow ? styles.handleRow : styles.handleColumn,
                  isResizing && styles.handleActive,
                )}
                onMouseDown={handleMouseDown}
              >
                <div
                  className={clsx(
                    styles.handleKnob,
                    isRow ? styles.handleKnobRow : styles.handleKnobColumn,
                    isResizing && styles.handleKnobActive,
                  )}
                />
              </div>
            )}
          </Fragment>
        )
      })}
    </div>
  )
}
