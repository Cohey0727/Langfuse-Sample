import { style, styleVariants, keyframes } from '@vanilla-extract/css'
import { theme } from '@configs'

const shimmer = keyframes({
  '0%': { backgroundPosition: '-200% 0' },
  '100%': { backgroundPosition: '200% 0' },
})

const pulseGlow = keyframes({
  '0%, 100%': { boxShadow: `0 0 0 0 ${theme.colors.activeBorder}40` },
  '50%': { boxShadow: `0 0 0 4px ${theme.colors.activeBorder}20` },
})

const styles = {
  root: style({
    display: 'inline-flex',
    alignItems: 'center',
    gap: theme.space.xs,
    padding: `${theme.space.xs} ${theme.space.md}`,
    borderRadius: theme.borderRadius.full,
    fontSize: theme.fontSizes.xs,
    fontWeight: theme.fontWeights.medium,
    transition: `all ${theme.transitions.normal}`,
    whiteSpace: 'nowrap',
  }),

  status: styleVariants({
    pending: {
      backgroundColor: theme.colors.borderLight,
      color: theme.colors.description,
      border: `1px solid ${theme.colors.border}`,
    },
    active: {
      backgroundColor: theme.colors.activeBg,
      color: theme.colors.primary,
      border: `1px solid ${theme.colors.activeBorder}`,
      animation: `${pulseGlow} 2s ease-in-out infinite`,
    },
    completed: {
      backgroundColor: theme.colors.successLight,
      color: theme.colors.success,
      border: `1px solid ${theme.colors.successBorder}`,
    },
    error: {
      backgroundColor: theme.colors.dangerLight,
      color: theme.colors.danger,
      border: `1px solid ${theme.colors.dangerBorder}`,
    },
  }),

  icon: style({
    display: 'inline-flex',
    fontSize: '0.65rem',
  }),

  activeShimmer: style({
    backgroundImage: `linear-gradient(90deg, transparent 0%, ${theme.colors.activeBorder}30 50%, transparent 100%)`,
    backgroundSize: '200% 100%',
    animation: `${shimmer} 2s linear infinite`,
  }),
}

export default styles
