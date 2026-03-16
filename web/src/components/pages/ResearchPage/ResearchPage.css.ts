import { style, keyframes } from '@vanilla-extract/css'
import { theme, mediaquery } from '@configs'

const spin = keyframes({
  from: { transform: 'rotate(0deg)' },
  to: { transform: 'rotate(360deg)' },
})

const fadeIn = keyframes({
  from: { opacity: 0, transform: 'translateY(8px)' },
  to: { opacity: 1, transform: 'translateY(0)' },
})

const styles = {
  centeredView: style({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    padding: theme.space.lg,
  }),

  centeredCard: style({
    width: '100%',
    maxWidth: '560px',
  }),

  leftPanel: style({
    height: '100%',
    overflowY: 'auto',
    padding: theme.space.xl,
  }),

  rightPanel: style({
    height: '100%',
    overflowY: 'auto',
    backgroundColor: theme.colors.surface,
  }),

  rightContent: style({
    padding: theme.space.xl,
    maxWidth: '800px',
  }),

  errorBanner: style({
    padding: `${theme.space.md} ${theme.space.lg}`,
    backgroundColor: theme.colors.dangerLight,
    color: theme.colors.danger,
    borderRadius: theme.borderRadius.md,
    border: `1px solid ${theme.colors.dangerBorder}`,
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.medium,
  }),

  emptyPanel: style({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    color: theme.colors.description,
    fontSize: theme.fontSizes.sm,
    padding: theme.space.xl,
    textAlign: 'center',
    lineHeight: '1.8',
  }),

  statusContainer: style({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    padding: theme.space.xl,
    animation: `${fadeIn} 0.4s ease-out`,
  }),

  statusSpinner: style({
    width: '40px',
    height: '40px',
    border: `3px solid ${theme.colors.border}`,
    borderTopColor: theme.colors.primary,
    borderRadius: '50%',
    animation: `${spin} 0.8s linear infinite`,
  }),

  statusTitle: style({
    fontSize: theme.fontSizes.lg,
    fontWeight: theme.fontWeights.semibold,
    color: theme.colors.body,
  }),

  statusDescription: style({
    fontSize: theme.fontSizes.sm,
    color: theme.colors.description,
    textAlign: 'center',
    maxWidth: '320px',
    lineHeight: '1.6',
  }),

  statusBadges: style({
    justifyContent: 'center',
  }),

  statusStatLabel: style({
    fontSize: theme.fontSizes.xs,
    color: theme.colors.description,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    fontWeight: theme.fontWeights.medium,
  }),

  statusStatValue: style({
    fontSize: theme.fontSizes.md,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.body,
  }),

  sourcesFeed: style({
    width: '100%',
    maxWidth: '480px',
    alignSelf: 'center',
  }),

  sourcesFeedTitle: style({
    fontSize: theme.fontSizes.xs,
    fontWeight: theme.fontWeights.semibold,
    color: theme.colors.description,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  }),

  sourcesList: style({
    display: 'flex',
    flexDirection: 'column',
    gap: theme.space.xs,
    maxHeight: '320px',
    overflowY: 'auto',
    paddingRight: theme.space.xs,
  }),

  sourceItem: style({
    display: 'flex',
    alignItems: 'flex-start',
    gap: theme.space.sm,
    padding: `${theme.space.sm} ${theme.space.md}`,
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    border: `1px solid ${theme.colors.borderLight}`,
    animation: `${fadeIn} 0.3s ease-out`,
  }),

  sourceTag: style({
    fontSize: '0.625rem',
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.primary,
    backgroundColor: theme.colors.primaryLight,
    padding: `2px ${theme.space.xs}`,
    borderRadius: theme.borderRadius.sm,
    whiteSpace: 'nowrap',
    marginTop: '2px',
    fontFamily: theme.fonts.mono,
    letterSpacing: '0.03em',
  }),

  sourceContent: style({
    flex: 1,
    minWidth: 0,
  }),

  sourceTitle: style({
    fontSize: theme.fontSizes.xs,
    fontWeight: theme.fontWeights.medium,
    color: theme.colors.body,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    display: 'block',
  }),

  sourceUrl: style({
    fontSize: '0.6875rem',
    color: theme.colors.description,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    display: 'block',
    fontFamily: theme.fonts.mono,
  }),
}

export default styles
