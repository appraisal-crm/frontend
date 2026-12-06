import { lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { HomeRedirect } from '../components/HomeRedirect';
import { RequireAuth } from '../components/RequireAuth';
import { RequireRole } from '../components/RequireRole';
import { CallbackPage } from '../pages/CallbackPage';
import { ForbiddenPage } from '../pages/ForbiddenPage';
import { Providers } from './providers';

const AppraisalPage = lazy(() => import('../pages/AppraisalPage').then((module) => ({ default: module.AppraisalPage })));
const AppraisalsPage = lazy(() => import('../pages/AppraisalsPage').then((module) => ({ default: module.AppraisalsPage })));
const FormulasPage = lazy(() => import('../pages/FormulasPage').then((module) => ({ default: module.FormulasPage })));
const InspectionPage = lazy(() => import('../pages/InspectionPage').then((module) => ({ default: module.InspectionPage })));
const InspectionsPage = lazy(() => import('../pages/InspectionsPage').then((module) => ({ default: module.InspectionsPage })));
const RequestsPage = lazy(() => import('../pages/RequestsPage').then((module) => ({ default: module.RequestsPage })));

export function App() {
  return (
    <Providers>
      <Routes>
        <Route path="/callback" element={<CallbackPage />} />
        <Route
          element={
            <RequireAuth>
              <AppShell />
            </RequireAuth>
          }
        >
          <Route index element={<HomeRedirect />} />
          <Route
            path="requests"
            element={
              <RequireRole anyOf={['appraiser', 'admin']}>
                <RequestsPage />
              </RequireRole>
            }
          />
          <Route
            path="inspections"
            element={
              <RequireRole anyOf={['inspector', 'appraiser', 'admin']}>
                <InspectionsPage />
              </RequireRole>
            }
          />
          <Route
            path="inspections/:id"
            element={
              <RequireRole anyOf={['inspector', 'appraiser', 'admin']}>
                <InspectionPage />
              </RequireRole>
            }
          />
          <Route
            path="appraisals"
            element={
              <RequireRole anyOf={['appraiser', 'admin']}>
                <AppraisalsPage />
              </RequireRole>
            }
          />
          <Route
            path="appraisals/:id"
            element={
              <RequireRole anyOf={['appraiser', 'admin']}>
                <AppraisalPage />
              </RequireRole>
            }
          />
          <Route
            path="formulas"
            element={
              <RequireRole anyOf={['admin']}>
                <FormulasPage />
              </RequireRole>
            }
          />
          <Route path="forbidden" element={<ForbiddenPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Providers>
  );
}
