import { style, keyframes } from '@vanilla-extract/css'
import { theme } from '@configs'

const fadeIn = keyframes({
  from: { opacity: 0, transform: 'translateY(4px)' },
  to: { opacity: 1, transform: 'translateY(0)' },
})

const styles = {
  container: style({
    height: '100%',
    overflowY: 'auto',
    padding: theme.space.xl,
  }),

  inner: style({
    maxWidth: '800px',
    margin: '0 auto',
  }),

  pageTitle: style({
    fontSize: theme.fontSizes.heading,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.body,
  }),

  emptyState: style({
    textAlign: 'center',
    padding: theme.space.xxxl,
    color: theme.colors.description,
    fontSize: theme.fontSizes.sm,
  }),

  threadCard: style({
    animation: `${fadeIn} 0.3s ease-out`,
    cursor: 'pointer',
    selectors: {
      '&:hover': {
        borderColor: theme.colors.activeBorder,
      },
    },
  }),

  threadHeader: style({
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: theme.space.md,
  }),

  threadTopic: style({
    fontSize: theme.fontSizes.md,
    fontWeight: theme.fontWeights.semibold,
    color: theme.colors.body,
    lineHeight: '1.4',
  }),

  threadContext: style({
    fontSize: theme.fontSizes.xs,
    color: theme.colors.description,
    lineHeight: '1.5',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
  }),

  threadMeta: style({
    display: 'flex',
    alignItems: 'center',
    gap: theme.space.lg,
    fontSize: theme.fontSizes.xs,
    color: theme.colors.description,
  }),

  metaItem: style({
    display: 'flex',
    alignItems: 'center',
    gap: theme.space.xs,
  }),

  metaValue: style({
    fontWeight: theme.fontWeights.medium,
    color: theme.colors.subText,
  }),

  statusDot: style({
    width: '8px',
    height: '8px',
    borderRadius: theme.borderRadius.full,
    flexShrink: 0,
  }),

  chatTimeline: style({
    borderLeft: `2px solid ${theme.colors.border}`,
    marginLeft: theme.space.md,
    paddingLeft: theme.space.lg,
    marginTop: theme.space.md,
  }),

  chatMessage: style({
    position: 'relative',
    animation: `${fadeIn} 0.3s ease-out`,
    selectors: {
      '&::before': {
        content: '""',
        position: 'absolute',
        left: `calc(-${theme.space.lg} - 5px)`,
        top: theme.space.sm,
        width: '8px',
        height: '8px',
        borderRadius: theme.borderRadius.full,
        backgroundColor: theme.colors.primary,
      },
    },
  }),

  chatQuery: style({
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.medium,
    color: theme.colors.body,
  }),

  chatMeta: style({
    fontSize: theme.fontSizes.xs,
    color: theme.colors.description,
  }),

  chatPreview: style({
    fontSize: theme.fontSizes.xs,
    color: theme.colors.subText,
    lineHeight: '1.5',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
  }),

  metaCost: style({
    fontSize: theme.fontSizes.xs,
    fontWeight: theme.fontWeights.semibold,
    color: theme.colors.success,
    fontFamily: theme.fonts.mono,
  }),

  threadCount: style({
    fontSize: theme.fontSizes.xs,
    color: theme.colors.primary,
    fontWeight: theme.fontWeights.medium,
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

  loadingContainer: style({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.space.xxxl,
    color: theme.colors.description,
    fontSize: theme.fontSizes.sm,
  }),
}

export default styles
