import { style, keyframes } from '@vanilla-extract/css'
import { theme } from '@configs'

const slideIn = keyframes({
  from: { opacity: 0, transform: 'translateY(12px)' },
  to: { opacity: 1, transform: 'translateY(0)' },
})

const progressPulse = keyframes({
  '0%': { width: '0%' },
  '100%': { width: '100%' },
})

const styles = {
  root: style({
    animation: `${slideIn} 0.4s ease-out`,
  }),

  statusLabel: style({
    fontSize: theme.fontSizes.md,
    fontWeight: theme.fontWeights.semibold,
    color: theme.colors.body,
  }),

  iterationLabel: style({
    fontSize: theme.fontSizes.sm,
    color: theme.colors.description,
    fontWeight: theme.fontWeights.medium,
  }),

  progressBar: style({
    width: '100%',
    height: '4px',
    backgroundColor: theme.colors.border,
    borderRadius: theme.borderRadius.full,
    overflow: 'hidden',
  }),

  progressFill: style({
    height: '100%',
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.full,
    transition: `width 0.5s ease-out`,
  }),

  progressIndeterminate: style({
    height: '100%',
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.full,
    animation: `${progressPulse} 2s ease-in-out infinite`,
  }),

  statLabel: style({
    fontSize: theme.fontSizes.xs,
    color: theme.colors.description,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    fontWeight: theme.fontWeights.medium,
  }),

  statValue: style({
    fontSize: theme.fontSizes.xl,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.body,
  }),

  separator: style({
    width: '1px',
    height: '40px',
    backgroundColor: theme.colors.border,
  }),

  modelBreakdown: style({
    display: 'flex',
    flexDirection: 'column',
    gap: theme.space.xs,
    padding: `${theme.space.sm} ${theme.space.md}`,
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
  }),

  modelRow: style({
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: theme.space.md,
  }),

  modelName: style({
    fontSize: theme.fontSizes.xs,
    fontWeight: theme.fontWeights.medium,
    color: theme.colors.subText,
  }),

  modelTokens: style({
    fontSize: theme.fontSizes.xs,
    color: theme.colors.description,
    fontFamily: theme.fonts.mono,
  }),
}

export default styles
