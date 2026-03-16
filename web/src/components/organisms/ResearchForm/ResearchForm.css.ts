import { style, keyframes } from '@vanilla-extract/css'
import { theme } from '@configs'

const fadeIn = keyframes({
  from: { opacity: 0, transform: 'translateY(8px)' },
  to: { opacity: 1, transform: 'translateY(0)' },
})

const styles = {
  root: style({
    animation: `${fadeIn} 0.4s ease-out`,
  }),

  header: style({
    marginBottom: theme.space.xl,
  }),

  title: style({
    fontSize: theme.fontSizes.heading,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.body,
    lineHeight: 1.3,
  }),

  subtitle: style({
    fontSize: theme.fontSizes.md,
    color: theme.colors.description,
    marginTop: theme.space.sm,
  }),

  formIcon: style({
    fontSize: '1.5rem',
  }),
}

export default styles
