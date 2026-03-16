import { Route, Switch } from 'wouter'
import { RootLayout } from '@components/layouts'
import { HomePage, ResearchPage, HistoryPage } from '@components/pages'

export const App = () => {
  return (
    <RootLayout>
      <Switch>
        <Route path="/" component={HomePage} />
        <Route path="/research/:jobId" component={ResearchPage} />
        <Route path="/history" component={HistoryPage} />
      </Switch>
    </RootLayout>
  )
}
