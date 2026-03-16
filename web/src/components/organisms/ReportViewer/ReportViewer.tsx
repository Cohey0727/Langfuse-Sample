import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Card } from '@components/atoms'
import styles from './ReportViewer.css'

interface ReportViewerProps {
  readonly markdown: string
}

export const ReportViewer = ({ markdown }: ReportViewerProps) => {
  return (
    <Card padding="lg" className={styles.root}>
      <Markdown remarkPlugins={[remarkGfm]}>{markdown}</Markdown>
    </Card>
  )
}
