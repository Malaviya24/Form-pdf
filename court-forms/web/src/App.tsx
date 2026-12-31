import React, { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { NetworkStatusBanner } from './components/NetworkStatusBanner';
import { Footer } from './components/Footer';
import { MobileBottomNav } from './components/MobileBottomNav';
import { getStoredUser } from './lib/api';
import { LanguageProvider } from './lib/LanguageContext';
import { findApprovedHtmlFormBySlug } from '../forms/registry.js';
import { renderDynamicFormHtml } from '../shared/dynamicFormEngine.js';
import { apiUrl, fetchWithTimeout } from './lib/api';
import { BrandLoader } from './components/BrandLoader';
import type { AuthUser } from './types';
import { HomePage } from './pages/HomePage';
import { AllFormsPage } from './pages/AllFormsPage';
import { CategoryFormsPage } from './pages/CategoryFormsPage';
import { FormDetailPage } from './pages/FormDetailPage';
import { FormFillerPage } from './pages/FormFillerPage';
import { ForcePasswordChangePage, ForgotPasswordPage, LoginPage, RegisterPage } from './pages/AuthPages';
import { MyPdfsPage, ProfilesPage } from './pages/VaultPages';
import { ToolsPage } from './pages/ToolsPage';
import { ToolRunnerPage } from './pages/ToolRunnerPage';
import { AdminPage } from './pages/AdminPage';
import { HtmlFormPage } from './pages/HtmlFormPage';
import { AboutPage, ContactPage, PrivacyPage, TermsPage } from './pages/StaticPages';

const SECRET_ADMIN_PATH = import.meta.env.VITE_ADMIN_PATH || '/cf-ctrl-8f4k9m2x7p';

function RequireAuth({ user, children }: { user: AuthUser | null; children: React.ReactElement }) {
  const location = useLocation();
  if (!user) {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?next=${next}&reason=auth_required`} replace />;
  }
  if (user.force_password_change && location.pathname !== '/force-password-change') {
    return <Navigate to="/force-password-change" replace />;
  }
  return children;
}

type DynamicRuntimeForm = {
  id: string;
  title: string;
  titleEn: string;
  version: string;
  updatedAt: string;
  status: 'draft' | 'approved';
  officialSourceUrl: string;
  officialSourceLabel: string;
  schema: Array<{
    id: string;
    label: string;
    example?: string;
    type: 'text' | 'textarea' | 'date' | 'tel' | 'number' | 'select' | 'photo_upload';
    options?: string[];
    optionsSource?: 'gujarat_districts' | 'gujarat_talukas';
    dependsOn?: string;
    maxFiles?: number;
    maxFileMb?: number;
    maxTotalMb?: number;
    required?: boolean;
    min?: number;
    minError?: string;
    extraGroup?: string;
    extraGroupLabel?: string;
    showWhen?: { field: string; equals?: string; startsWith?: string; in?: string[] };
  }>;
  template: (data: Record<string, string>) => string;
};

function SmartFormFillerRoute() {
  const { slug = '' } = useParams();
  const approvedHtml = findApprovedHtmlFormBySlug(slug) as { id: string } | null;
  const [dynForm, setDynForm] = useState<DynamicRuntimeForm | null>(null);
  const [checkingDyn, setCheckingDyn] = useState(!approvedHtml);

  useEffect(() => {
    if (approvedHtml) {
      setDynForm(null);
      setCheckingDyn(false);
      return;
    }
    let cancelled = false;
    setCheckingDyn(true);
    setDynForm(null);
    fetchWithTimeout(apiUrl(`/api/forms/${encodeURIComponent(slug)}/dynamic-bundle`))
      .then(async (res) => {
        if (!res.ok) return null;
        const json = (await res.json()) as {
          form: Omit<DynamicRuntimeForm, 'template'>;
          schema: DynamicRuntimeForm['schema'];
          template_html: string;
        };
        if (!json?.form || !json.template_html) return null;
        const schema = Array.isArray(json.schema) ? json.schema : [];
        const tplHtml = String(json.template_html);
        return {
          ...json.form,
          status: 'approved' as const,
          schema,
          template: (data: Record<string, string>) => renderDynamicFormHtml(tplHtml, schema, data),
        };
      })
      .then((resolved) => {
        if (!cancelled) setDynForm(resolved);
      })
      .catch(() => {
        if (!cancelled) setDynForm(null);
      })
      .finally(() => {
        if (!cancelled) setCheckingDyn(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slug, approvedHtml]);

  if (approvedHtml) return <HtmlFormPage forcedId={approvedHtml.id} />;
  if (checkingDyn) {
    return (
      <div className="container-app py-10">
        <BrandLoader label="ફોર્મ લોડ થઈ રહ્યું છે..." />
      </div>
    );
  }
  if (dynForm) return <HtmlFormPage dynamicForm={dynForm} />;
  return <FormFillerPage />;
}

function AppShell({ user, setUser }: { user: AuthUser | null; setUser: React.Dispatch<React.SetStateAction<AuthUser | null>> }) {
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);
  const isToolRunner = /^\/tools\/[^/]+$/.test(location.pathname);
  const isFormFiller = /^\/forms\/[^/]+\/fill$/.test(location.pathname) || /^\/v2\/forms\/[^/]+$/.test(location.pathname);
  const isAdminRoute = location.pathname.startsWith(SECRET_ADMIN_PATH);
  const isWorkspaceRunner = isToolRunner || isFormFiller || isAdminRoute;

  return (
    <div className="min-h-screen flex flex-col bg-app-bg overflow-x-hidden">
      <Navbar user={user} onUserChange={setUser} drawerOpen={drawerOpen} onDrawerChange={setDrawerOpen} />
      <NetworkStatusBanner />
      <main className={`flex-1 flex flex-col ${!isWorkspaceRunner ? 'pb-24 md:pb-0' : ''}`}>
        <Routes>
          <Route path="/" element={user ? <Navigate to="/all-forms" replace /> : <HomePage user={null} />} />
          <Route path="/all-forms" element={<AllFormsPage user={user} />} />
          <Route path="/category/:slug" element={<CategoryFormsPage user={user} />} />
          <Route path="/forms/:slug" element={<FormDetailPage user={user} />} />
          <Route
            path="/forms/:slug/fill"
            element={
              <RequireAuth user={user}>
                <SmartFormFillerRoute />
              </RequireAuth>
            }
          />
          <Route path="/tools" element={<ToolsPage user={user} />} />
          <Route
            path="/tools/:slug"
            element={
              <RequireAuth user={user}>
                <ToolRunnerPage />
              </RequireAuth>
            }
          />
          <Route
            path="/my-pdfs"
            element={
              <RequireAuth user={user}>
                <MyPdfsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/profiles"
            element={
              <RequireAuth user={user}>
                <ProfilesPage />
              </RequireAuth>
            }
          />
          <Route path="/login" element={<LoginPage onAuth={setUser} />} />
          <Route path="/register" element={<RegisterPage onAuth={setUser} />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route
            path="/force-password-change"
            element={
              <RequireAuth user={user}>
                <ForcePasswordChangePage onAuth={setUser} />
              </RequireAuth>
            }
          />
          <Route
            path="/v2/forms/:id"
            element={
              <RequireAuth user={user}>
                <HtmlFormPage />
              </RequireAuth>
            }
          />
          <Route path={SECRET_ADMIN_PATH} element={<AdminPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact-us" element={<ContactPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="*" element={<Navigate to={user ? '/all-forms' : '/'} replace />} />
        </Routes>
      </main>
      {!isWorkspaceRunner && (
        <div className={!user && location.pathname === '/' ? '' : 'hidden md:block'}>
          <Footer />
        </div>
      )}
      {!isWorkspaceRunner && !drawerOpen && <MobileBottomNav user={user} />}
    </div>
  );
}

export function App() {
  const [user, setUser] = useState<AuthUser | null>(() => getStoredUser());

  return (
    <LanguageProvider>
      <BrowserRouter>
        <AppShell user={user} setUser={setUser} />
      </BrowserRouter>
    </LanguageProvider>
  );
}

export default App;
