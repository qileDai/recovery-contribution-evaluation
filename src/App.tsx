import { Component, onMount } from 'solid-js';
import { Router, Route } from '@solidjs/router';
import { Layout } from './components/Layout';
import { HomePage, RulesPage, VerificationPage, ArchivePage, AuditPage, StatisticsPage, ExportPage, ResetPage } from './pages';
import { initializeStores } from './stores';
import './styles/global.css';

const App: Component = () => {
  onMount(() => {
    initializeStores();
  });

  return (
    <Router root={Layout}>
      <Route path="/" component={HomePage} />
      <Route path="/rules" component={RulesPage} />
      <Route path="/verification" component={VerificationPage} />
      <Route path="/archive" component={ArchivePage} />
      <Route path="/audit" component={AuditPage} />
      <Route path="/statistics" component={StatisticsPage} />
      <Route path="/export" component={ExportPage} />
      <Route path="/reset" component={ResetPage} />
    </Router>
  );
};

export default App;