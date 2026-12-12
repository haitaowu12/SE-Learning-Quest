import { Component, Suspense, lazy, useEffect, useState } from 'react';
import type { ReactNode } from 'react';

const games = {
  skyline: {
    title: 'Skyline · Asterfall Quay',
    app: 'skyline',
    screen: lazy(() => import('./skyline/App.tsx')),
  },
  breakwater: {
    title: 'Breakwater · Asterfall Coast Radio',
    app: 'breakwater',
    screen: lazy(() => import('./breakwater/App.tsx')),
  },
  classic: {
    title: 'Asterfall: The Last Relay · SE Learning Quest',
    app: 'rpg',
    screen: lazy(() => import('./rpg/App.tsx')),
  },
  legacy: {
    title: 'SE Learning Quest · Learning episodes',
    app: 'legacy',
    screen: lazy(() => import('./app/LegacyApp.tsx')),
  },
  adventure: {
    title: 'Asterfall · The Missing Keeper · Illustrated RPG',
    app: 'adventure',
    screen: lazy(() => import('./adventure/App.tsx')),
  },
  council: {
    title: 'Asterfall · The Missing Address · Illustrated RPG',
    app: 'adventure',
    screen: lazy(() => import('./adventure/council/App.tsx')),
  },
  archive: {
    title: 'Asterfall · The Green Tally · Illustrated RPG',
    app: 'adventure',
    screen: lazy(() => import('./adventure/archive/App.tsx')),
  },
  voyage: {
    title: 'Asterfall · The Last Relay · Illustrated RPG',
    app: 'adventure',
    screen: lazy(() => import('./adventure/voyage/App.tsx')),
  },
};
const routes = {
  '#skyline': 'skyline',
  '#classic': 'classic',
  '#asterfall': 'classic',
  '': 'breakwater',
  '#breakwater': 'breakwater',
  '#episodes': 'legacy',
  '#adventure': 'adventure',
  '#adventure/council': 'council',
  '#adventure/archive': 'archive',
  '#adventure/voyage': 'voyage',
} as const;
const currentRoute = () => routes[window.location.hash as keyof typeof routes] ?? 'classic';

class AppBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <main style={{ padding: '3rem', color: '#f2ead5', fontFamily: 'system-ui' }}>
        <h1>The expedition was interrupted.</h1>
        <p>
          Your stored save has not been reset. Reload the page to restore it. Save recovery is available in
          Settings.
        </p>
        <button onClick={() => window.location.reload()}>Reload the expedition</button>
      </main>
    ) : (
      this.props.children
    );
  }
}

export function AppRouter() {
  const [route, setRoute] = useState(currentRoute);
  useEffect(() => {
    const change = () => setRoute(currentRoute());
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);
  const { app, title, screen: Screen } = games[route];
  useEffect(() => {
    document.body.dataset.app = app;
    document.title = title;
  }, [app, title]);
  return (
    <AppBoundary>
      <Suspense
        fallback={
          <main style={{ padding: '3rem', color: '#e6d9b4', fontFamily: 'system-ui' }} role="status">
            Lighting the relay…
          </main>
        }
      >
        <Screen />
      </Suspense>
    </AppBoundary>
  );
}
