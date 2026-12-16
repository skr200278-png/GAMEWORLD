/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { AuthProvider } from './context/AuthContext';
import { PortalProvider } from './context/PortalContext';
import { ToastProvider } from './context/ToastContext';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AllGamesPage } from './pages/AllGamesPage';
import { AuthPage } from './pages/AuthPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { CategoryDetailPage } from './pages/CategoryDetailPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { GamePlayerPage } from './pages/GamePlayerPage';
import { HomePage } from './pages/HomePage';
import { AboutPage, ContactPage, PrivacyPage, TermsPage } from './pages/InfoPages';
import { ProfilePage } from './pages/ProfilePage';

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AuthProvider>
          <PortalProvider>
            <BrowserRouter>
              <Layout>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/games" element={<AllGamesPage />} />
                  <Route
                    path="/popular"
                    element={
                      <AllGamesPage
                        presetSort="popular"
                        pageTitle="Popular Games"
                        pageDescription="Most-played HTML5 games ranked by recorded player sessions."
                      />
                    }
                  />
                  <Route
                    path="/new"
                    element={
                      <AllGamesPage
                        presetSort="newest"
                        pageTitle="New Games"
                        pageDescription="Latest HTML5 releases and recently added titles on GAMEWORLD."
                      />
                    }
                  />
                  <Route path="/categories" element={<CategoriesPage />} />
                  <Route path="/category/:slug" element={<CategoryDetailPage />} />
                  <Route path="/game/:slug" element={<GamePlayerPage />} />
                  <Route path="/favorites" element={<FavoritesPage />} />
                  <Route path="/login" element={<AuthPage mode="login" />} />
                  <Route path="/register" element={<AuthPage mode="register" />} />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/privacy" element={<PrivacyPage />} />
                  <Route path="/terms" element={<TermsPage />} />
                  <Route path="/admin" element={<AdminDashboardPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Layout>
            </BrowserRouter>
          </PortalProvider>
        </AuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}
