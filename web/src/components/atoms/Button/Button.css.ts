import { style, styleVariants, keyframes } from '@vanilla-extract/css'
import { theme } from '@configs'

const pulse = keyframes({
  '0%, 100%': { opacity: 1 },
  '50%': { opacity: 0.6 },
})

const styles = {
  root: style({
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.space.sm,
    fontFamily: theme.fonts.body,
    fontWeight: theme.fontWeights.semibold,
    borderRadius: theme.borderRadius.md,
    border: 'none',
    cursor: 'pointer',
    transition: `all ${theme.transitions.normal}`,
    outline: 'none',
    whiteSpace: 'nowrap',
    selectors: {
      '&:disabled': {
        opacity: 0.5,
        cursor: 'not-allowed',
        transform: 'none',
      },
      '&:focus-visible': {
        boxShadow: `0 0 0 3px ${theme.colors.primaryLight}`,
      },
    },
  }),

  variant: styleVariants({
    filled: {
      backgroundColor: theme.colors.primary,
      color: theme.colors.white,
      boxShadow: theme.shadows.sm,
      selectors: {
        '&:hover:not(:disabled)': {
          backgroundColor: theme.colors.primaryDeep,
          boxShadow: theme.shadows.md,
          transform: 'translateY(-1px)',
        },
        '&:active:not(:disabled)': {
          transform: 'translateY(0)',
          boxShadow: theme.shadows.sm,
        },
      },
    },
    outlined: {
      backgroundColor: 'transparent',
      color: theme.colors.primary,
      border: `1px solid ${theme.colors.primary}`,
      selectors: {
        '&:hover:not(:disabled)': {
          backgroundColor: theme.colors.primaryLight,
        },
      },
    },
    ghost: {
      backgroundColor: 'transparent',
      color: theme.colors.subText,
      selectors: {
        '&:hover:not(:disabled)': {
          backgroundColor: theme.colors.borderLight,
        },
      },
    },
    secondary: {
      backgroundColor: theme.colors.borderLight,
      color: theme.colors.subText,
      border: `1px solid ${theme.colors.border}`,
      selectors: {
        '&:hover:not(:disabled)': {
          backgroundColor: theme.colors.border,
        },
      },
    },
  }),

  size: styleVariants({
    sm: {
      height: '32px',
      padding: `0 ${theme.space.md}`,
      fontSize: theme.fontSizes.sm,
    },
    md: {
      height: '40px',
      padding: `0 ${theme.space.lg}`,
      fontSize: theme.fontSizes.md,
    },
    lg: {
      height: '48px',
      padding: `0 ${theme.space.xl}`,
      fontSize: theme.fontSizes.lg,
    },
  }),

  loading: style({
    animation: `${pulse} 1.5s ease-in-out infinite`,
  }),

  fullWidth: style({
    width: '100%',
  }),
}

export default styles
