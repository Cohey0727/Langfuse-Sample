import { style, styleVariants } from '@vanilla-extract/css'
import { theme } from '@configs'

const styles = {
  root: style({
    display: 'flex',
    flexDirection: 'row',
  }),

  align: styleVariants({
    start: { alignItems: 'flex-start' },
    center: { alignItems: 'center' },
    end: { alignItems: 'flex-end' },
    stretch: { alignItems: 'stretch' },
  }),

  justify: styleVariants({
    start: { justifyContent: 'flex-start' },
    center: { justifyContent: 'center' },
    end: { justifyContent: 'flex-end' },
    'space-between': { justifyContent: 'space-between' },
    'space-around': { justifyContent: 'space-around' },
  }),

  gap: styleVariants({
    none: { gap: '0' },
    xs: { gap: theme.space.xs },
    sm: { gap: theme.space.sm },
    md: { gap: theme.space.md },
    lg: { gap: theme.space.lg },
    xl: { gap: theme.space.xl },
    xxl: { gap: theme.space.xxl },
  }),

  wrap: style({
    flexWrap: 'wrap',
  }),
}

export default styles
