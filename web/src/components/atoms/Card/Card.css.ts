import { style, styleVariants } from '@vanilla-extract/css'
import { theme } from '@configs'

const styles = {
  root: style({
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    border: `1px solid ${theme.colors.border}`,
    overflow: 'hidden',
    transition: `all ${theme.transitions.normal}`,
  }),

  padding: styleVariants({
    none: {},
    sm: { padding: theme.space.md },
    md: { padding: theme.space.xl },
    lg: { padding: theme.space.xxl },
  }),

  elevated: style({
    boxShadow: theme.shadows.md,
    border: 'none',
    selectors: {
      '&:hover': {
        boxShadow: theme.shadows.lg,
        transform: 'translateY(-2px)',
      },
    },
  }),
}

export default styles
