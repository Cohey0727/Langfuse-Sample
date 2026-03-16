import { style, globalStyle, keyframes } from '@vanilla-extract/css'
import { theme } from '@configs'

const fadeIn = keyframes({
  from: { opacity: 0 },
  to: { opacity: 1 },
})

const styles = {
  root: style({
    animation: `${fadeIn} 0.5s ease-out`,
    lineHeight: 1.8,
  }),
}

export default styles

globalStyle(`${styles.root} h1`, {
  fontSize: theme.fontSizes.xxl,
  fontWeight: theme.fontWeights.bold,
  color: theme.colors.body,
  marginTop: theme.space.xxl,
  marginBottom: theme.space.lg,
  paddingBottom: theme.space.sm,
  borderBottom: `2px solid ${theme.colors.border}`,
})

globalStyle(`${styles.root} h2`, {
  fontSize: theme.fontSizes.xl,
  fontWeight: theme.fontWeights.semibold,
  color: theme.colors.body,
  marginTop: theme.space.xl,
  marginBottom: theme.space.md,
})

globalStyle(`${styles.root} h3`, {
  fontSize: theme.fontSizes.lg,
  fontWeight: theme.fontWeights.semibold,
  color: theme.colors.subText,
  marginTop: theme.space.xl,
  marginBottom: theme.space.sm,
})

globalStyle(`${styles.root} p`, {
  marginBottom: theme.space.lg,
  color: theme.colors.subText,
})

globalStyle(`${styles.root} ul, ${styles.root} ol`, {
  marginBottom: theme.space.lg,
  paddingLeft: theme.space.xl,
})

globalStyle(`${styles.root} li`, {
  marginBottom: theme.space.sm,
  color: theme.colors.subText,
})

globalStyle(`${styles.root} blockquote`, {
  borderLeft: `3px solid ${theme.colors.primary}`,
  paddingLeft: theme.space.lg,
  margin: `${theme.space.lg} 0`,
  color: theme.colors.description,
  fontStyle: 'italic',
})

globalStyle(`${styles.root} code`, {
  fontFamily: theme.fonts.mono,
  fontSize: '0.9em',
  backgroundColor: theme.colors.borderLight,
  padding: `2px ${theme.space.xs}`,
  borderRadius: theme.borderRadius.sm,
  color: theme.colors.primaryDeep,
})

globalStyle(`${styles.root} pre`, {
  backgroundColor: '#1e293b',
  color: '#e2e8f0',
  padding: theme.space.lg,
  borderRadius: theme.borderRadius.md,
  overflow: 'auto',
  marginBottom: theme.space.lg,
})

globalStyle(`${styles.root} pre code`, {
  backgroundColor: 'transparent',
  padding: 0,
  color: 'inherit',
})

globalStyle(`${styles.root} table`, {
  width: '100%',
  borderCollapse: 'collapse',
  marginBottom: theme.space.lg,
  fontSize: theme.fontSizes.sm,
})

globalStyle(`${styles.root} th`, {
  textAlign: 'left',
  padding: `${theme.space.sm} ${theme.space.md}`,
  borderBottom: `2px solid ${theme.colors.border}`,
  fontWeight: theme.fontWeights.semibold,
  color: theme.colors.body,
  backgroundColor: theme.colors.borderLight,
})

globalStyle(`${styles.root} td`, {
  padding: `${theme.space.sm} ${theme.space.md}`,
  borderBottom: `1px solid ${theme.colors.border}`,
  color: theme.colors.subText,
})

globalStyle(`${styles.root} tr:hover td`, {
  backgroundColor: theme.colors.borderLight,
})

globalStyle(`${styles.root} hr`, {
  border: 'none',
  height: '1px',
  backgroundColor: theme.colors.border,
  margin: `${theme.space.xl} 0`,
})

globalStyle(`${styles.root} strong`, {
  fontWeight: theme.fontWeights.semibold,
  color: theme.colors.body,
})

globalStyle(`${styles.root} a`, {
  color: theme.colors.primary,
  textDecoration: 'none',
  borderBottom: `1px solid transparent`,
  transition: `border-color ${theme.transitions.fast}`,
})

globalStyle(`${styles.root} a:hover`, {
  borderBottom: `1px solid ${theme.colors.primary}`,
})
