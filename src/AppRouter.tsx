import { Component, Suspense, lazy, useEffect, useState } from 'react';
import type { ReactNode } from 'react';

const Breakwater = lazy(() => import('./breakwater/App.tsx'));
const RpgApp = lazy(() => import('./rpg/App.tsx'));
const LegacyApp = lazy(() => import('./app/LegacyApp.tsx'));
const AdventureApp = lazy(() => import('./adventure/App.tsx'));
const CouncilApp = lazy(() => import('./adventure/council/App.tsx'));
const ArchiveApp = lazy(() => import('./adventure/archive/App.tsx'));
const VoyageApp = lazy(() => import('./adventure/voyage/App.tsx'));
const routes = {
  '#classic': 'classic', '#asterfall': 'classic', '': 'breakwater', '#breakwater': 'breakwater', '#episodes': 'legacy', '#adventure': 'adventure',
  '#adventure/council': 'council', '#adventure/archive': 'archive', '#adventure/voyage': 'voyage',
} as const;
const currentRoute = () => routes[window.location.hash as keyof typeof routes] ?? 'classic';

class AppBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed ? <main style={{ padding: '3rem', color: '#f2ead5', fontFamily: 'system-ui' }}><h1>The expedition was interrupted.</h1><p>Your stored save has not been reset. Reload the page to restore it. Save recovery is available in Settings.</p><button onClick={() => window.location.reload()}>Reload the expedition</button></main> : this.props.children;
  }
}

export function AppRouter() {
  const [route, setRoute] = useState(currentRoute);
  useEffect(() => {
    const change = () => setRoute(currentRoute());
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);
  useEffect(() => {
    document.body.dataset.app = route === 'classic' ? 'rpg' : route === 'council' || route === 'archive' || route === 'voyage' ? 'adventure' : route;
    document.title = route === 'breakwater' ? 'Breakwater · Asterfall Coast Radio' : route === 'legacy' ? 'SE Learning Quest · Learning episodes' : route === 'voyage' ? 'Asterfall · The Last Relay · Illustrated RPG' : route === 'archive' ? 'Asterfall · The Green Tally · Illustrated RPG' : route === 'council' ? 'Asterfall · The Missing Address · Illustrated RPG' : route === 'adventure' ? 'Asterfall · The Missing Keeper · Illustrated RPG' : 'Asterfall: The Last Relay · SE Learning Quest';
  }, [route]);
  return <AppBoundary><Suspense fallback={<main style={{ padding: '3rem', color: '#e6d9b4', fontFamily: 'system-ui' }} role="status">Lighting the relay…</main>}>{route === 'breakwater' ? <Breakwater /> : route === 'legacy' ? <LegacyApp /> : route === 'voyage' ? <VoyageApp /> : route === 'archive' ? <ArchiveApp /> : route === 'council' ? <CouncilApp /> : route === 'adventure' ? <AdventureApp /> : <RpgApp />}</Suspense></AppBoundary>;
}
