import { style } from '@vanilla-extract/css'
import { theme } from '@configs'

const styles = {
  container: style({
    display: 'flex',
    width: '100%',
    height: '100%',
  }),

  row: style({
    flexDirection: 'row',
  }),

  column: style({
    flexDirection: 'column',
  }),

  panel: style({
    overflow: 'hidden',
    flexShrink: 0,
    ':last-child': {
      flex: 1,
      flexShrink: 1,
    },
  }),

  handle: style({
    position: 'relative',
    flexShrink: 0,
    backgroundColor: theme.colors.border,
    transition: `background-color ${theme.transitions.normal}`,
    ':hover': {
      backgroundColor: theme.colors.primary,
    },
  }),

  handleRow: style({
    width: '1px',
    cursor: 'ew-resize',
  }),

  handleColumn: style({
    height: '1px',
    cursor: 'ns-resize',
  }),

  handleActive: style({
    backgroundColor: theme.colors.primary,
  }),

  handleKnob: style({
    position: 'absolute',
    backgroundColor: theme.colors.border,
    borderRadius: theme.borderRadius.full,
    transition: `background-color ${theme.transitions.normal}`,
    ':hover': {
      backgroundColor: theme.colors.primary,
    },
  }),

  handleKnobRow: style({
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: '6px',
    height: '40px',
  }),

  handleKnobColumn: style({
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: '40px',
    height: '6px',
  }),

  handleKnobActive: style({
    backgroundColor: theme.colors.primary,
  }),
}

export default styles
