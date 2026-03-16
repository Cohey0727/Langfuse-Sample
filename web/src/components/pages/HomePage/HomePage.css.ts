import { style } from '@vanilla-extract/css'
import { theme } from '@configs'

const styles = {
  container: style({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    padding: theme.space.lg,
  }),

  card: style({
    width: '100%',
    maxWidth: '560px',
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
}

export default styles
