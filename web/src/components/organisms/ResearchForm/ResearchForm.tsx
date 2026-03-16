import { useState } from 'react'
import { Col, Row, Button, Input, Textarea, Slider, Card } from '@components/atoms'
import styles from './ResearchForm.css'

interface ResearchFormProps {
  readonly onSubmit: (topic: string, userContext: string, maxIterations: number) => void
  readonly isSubmitting: boolean
}

export const ResearchForm = ({ onSubmit, isSubmitting }: ResearchFormProps) => {
  const [topic, setTopic] = useState('')
  const [userContext, setUserContext] = useState('')
  const [maxIterations, setMaxIterations] = useState(4)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (topic.trim()) {
      onSubmit(topic.trim(), userContext.trim(), maxIterations)
    }
  }

  return (
    <Card padding="lg" elevated className={styles.root}>
      <Col gap="xl">
        <div className={styles.header}>
          <Row gap="md" align="center">
            <span className={styles.formIcon}>&#128270;</span>
            <Col gap="xs">
              <h2 className={styles.title}>New Research</h2>
              <p className={styles.subtitle}>
                Enter a stock ticker, company name, or market topic to research.
              </p>
            </Col>
          </Row>
        </div>

        <Col as="form" gap="lg" onSubmit={handleSubmit}>
          <Input
            id="topic"
            label="Topic / Ticker"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g. AAPL, Tesla, Bitcoin"
            required
            disabled={isSubmitting}
          />

          <Textarea
            id="userContext"
            label="Context (optional)"
            value={userContext}
            onChange={(e) => setUserContext(e.target.value)}
            placeholder="Any specific focus areas or questions..."
            disabled={isSubmitting}
            rows={3}
          />

          <Slider
            id="maxIterations"
            label="Max Iterations"
            min={1}
            max={10}
            value={maxIterations}
            onChange={(e) => setMaxIterations(Number(e.currentTarget.value))}
            disabled={isSubmitting}
          />

          <Button type="submit" size="lg" fullWidth loading={isSubmitting} disabled={!topic.trim()}>
            Start Research
          </Button>
        </Col>
      </Col>
    </Card>
  )
}
