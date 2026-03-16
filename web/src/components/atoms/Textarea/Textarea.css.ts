import { style } from '@vanilla-extract/css'
import { theme } from '@configs'

const styles = {
  root: style({
    width: '100%',
    padding: `${theme.space.sm} ${theme.space.md}`,
    fontSize: theme.fontSizes.sm,
    fontFamily: theme.fonts.body,
    color: theme.colors.body,
    backgroundColor: theme.colors.surface,
    border: `1px solid ${theme.colors.border}`,
    borderRadius: theme.borderRadius.md,
    outline: 'none',
    resize: 'vertical',
    lineHeight: 1.6,
    transition: `all ${theme.transitions.normal}`,
    selectors: {
      '&::placeholder': {
        color: theme.colors.placeholder,
      },
      '&:focus': {
        borderColor: theme.colors.primary,
        boxShadow: `0 0 0 3px ${theme.colors.primaryLight}`,
      },
      '&:disabled': {
        backgroundColor: theme.colors.borderLight,
        color: theme.colors.description,
        cursor: 'not-allowed',
      },
    },
  }),

  label: style({
    display: 'block',
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.semibold,
    color: theme.colors.body,
    marginBottom: theme.space.xs,
  }),
}

export default styles
