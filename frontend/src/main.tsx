import '@fontsource-variable/urbanist';
import '@fontsource/dm-mono/400.css';
import '@fontsource/dm-mono/500.css';
import { StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Empty } from './components/ui';
import { StoreProvider, useStore } from './data/Store';
import { ThemeProvider } from './hooks/Theme';
import { NAV } from './lib/perm';
import { Account } from './pages/Account';
import { ActivityLog } from './pages/ActivityLog';
import { Cameras } from './pages/Cameras';
import { ClipRequests } from './pages/ClipRequests';
import { IncidentDetail } from './pages/IncidentDetail';
import { Incidents } from './pages/Incidents';
import { Login } from './pages/Login';
import { Monitor } from './pages/Monitor';
import { Overview } from './pages/Overview';
import { PublicClip } from './pages/PublicClip';
import { Review } from './pages/Review';
import { Settings } from './pages/Settings';
import { Users } from './pages/Users';
import './styles.css';

/** Pages are shown only to the roles in SRS Table 7. */
function Guard({ path, children }: { path: string; children: ReactNode }) {
  const { me } = useStore();
  const item = NAV.find((n) => n.to === path);
  if (me && item && !item.roles.includes(me.role)) {
    return (
      <section className="block">
        <Empty title="Your role cannot open this page">
          <Link to="/" className="link">Back to the overview</Link>
        </Empty>
      </section>
    );
  }
  return <>{children}</>;
}

function NotFound() {
  return (
    <section className="block">
      <Empty title="No page at this address"><Link to="/" className="link">Back to the overview</Link></Empty>
    </section>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <StoreProvider>
        <BrowserRouter>
          <Routes>
            <Route path="login" element={<Login />} />
            <Route path="c/:token" element={<PublicClip />} />
            <Route element={<Layout />}>
              <Route index element={<Overview />} />
              <Route path="monitor" element={<Guard path="/monitor"><Monitor /></Guard>} />
              <Route path="review" element={<Guard path="/review"><Review /></Guard>} />
              <Route path="incidents" element={<Incidents />} />
              <Route path="incidents/:id" element={<IncidentDetail />} />
              <Route path="requests" element={<Guard path="/requests"><ClipRequests /></Guard>} />
              <Route path="cameras" element={<Guard path="/cameras"><Cameras /></Guard>} />
              <Route path="users" element={<Guard path="/users"><Users /></Guard>} />
              <Route path="log" element={<ActivityLog />} />
              <Route path="settings" element={<Guard path="/settings"><Settings /></Guard>} />
              <Route path="account" element={<Account />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </StoreProvider>
    </ThemeProvider>
  </StrictMode>,
);
