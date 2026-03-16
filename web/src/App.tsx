import { Route, Switch } from 'wouter'
import { RootLayout } from '@components/layouts'
import { HomePage, ResearchPage } from '@components/pages'

export const App = () => {
  return (
    <RootLayout>
      <Switch>
        <Route path="/" component={HomePage} />
        <Route path="/research/:jobId" component={ResearchPage} />
      </Switch>
    </RootLayout>
  )
}
