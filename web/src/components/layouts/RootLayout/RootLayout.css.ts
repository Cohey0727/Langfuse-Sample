import { style } from '@vanilla-extract/css'
import { theme } from '@configs'

const styles = {
  root: style({
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    backgroundColor: theme.colors.background,
  }),

  header: style({
    flexShrink: 0,
    padding: `${theme.space.md} ${theme.space.xl}`,
    borderBottom: `1px solid ${theme.colors.border}`,
    backgroundColor: theme.colors.surface,
  }),

  logo: style({
    fontSize: theme.fontSizes.lg,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.body,
    letterSpacing: '-0.02em',
  }),

  logoAccent: style({
    color: theme.colors.primary,
  }),

  headerSubtext: style({
    fontSize: theme.fontSizes.xs,
    color: theme.colors.description,
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
  }),

  headerLink: style({
    textDecoration: 'none',
    color: 'inherit',
    ':hover': {
      textDecoration: 'none',
    },
  }),

  historyLink: style({
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.medium,
    color: theme.colors.description,
    textDecoration: 'none',
    transition: `color ${theme.transitions.fast}`,
    ':hover': {
      color: theme.colors.primary,
      textDecoration: 'none',
    },
  }),

  main: style({
    flex: 1,
    overflow: 'hidden',
  }),
}

export default styles
