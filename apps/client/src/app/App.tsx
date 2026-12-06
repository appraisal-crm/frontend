import { lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { RequireAuth } from '../components/RequireAuth';
import { CallbackPage } from '../pages/CallbackPage';
import { Providers } from './providers';

const HomePage = lazy(() => import('../pages/HomePage').then((module) => ({ default: module.HomePage })));
const NewRequestPage = lazy(() => import('../pages/NewRequestPage').then((module) => ({ default: module.NewRequestPage })));

export function App() {
  return (
    <Providers>
      <Routes>
        <Route path="/callback" element={<CallbackPage />} />
        <Route element={<RequireAuth><Layout /></RequireAuth>}>
          <Route index element={<HomePage />} />
          <Route path="/new" element={<NewRequestPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Providers>
  );
}
