import { style } from '@vanilla-extract/css'
import { theme } from '@configs'

const styles = {
  root: style({
    width: '100%',
    height: '6px',
    WebkitAppearance: 'none',
    appearance: 'none',
    backgroundColor: theme.colors.border,
    borderRadius: theme.borderRadius.full,
    outline: 'none',
    cursor: 'pointer',
    transition: `all ${theme.transitions.normal}`,
    selectors: {
      '&::-webkit-slider-thumb': {
        WebkitAppearance: 'none',
        appearance: 'none',
        width: '20px',
        height: '20px',
        borderRadius: '50%',
        backgroundColor: theme.colors.primary,
        border: `2px solid ${theme.colors.white}`,
        boxShadow: theme.shadows.md,
        cursor: 'pointer',
        transition: `all ${theme.transitions.normal}`,
      },
      '&::-webkit-slider-thumb:hover': {
        transform: 'scale(1.15)',
        boxShadow: theme.shadows.lg,
      },
      '&:disabled': {
        opacity: 0.5,
        cursor: 'not-allowed',
      },
    },
  }),

  label: style({
    display: 'block',
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.semibold,
    color: theme.colors.body,
    marginBottom: theme.space.sm,
  }),

  value: style({
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.primary,
  }),
}

export default styles
