import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Heart,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePortal } from '../context/PortalContext';
import { useToast } from '../context/ToastContext';
import { isSafeAssetOrHttpsUrl, isSafeExternalHttpsUrl } from '../lib/validation';
import { AdPlacementSlot } from './AdPlacementSlot';
import { PWAInstallButton } from './PWAInstallButton';
import { OfflineIndicator } from './OfflineIndicator';

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, userProfile, isAdmin, logout } = useAuth();
  const { siteSettings } = usePortal();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    if (q) {
      navigate(`/games?q=${encodeURIComponent(q)}`);
    } else {
      navigate('/games');
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      setAccountMenuOpen(false);
      setMobileMenuOpen(false);
      showToast('Signed out of GAMEWORLD.', 'info');
      navigate('/');
    } catch {
      showToast('Failed to sign out. Please try again.', 'error');
    }
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap shrink-0 text-sm font-bold transition-colors py-1 border-b-2 ${
      isActive
        ? 'border-cyan-400 text-white'
        : 'border-transparent text-slate-300 hover:text-white hover:border-slate-500'
    }`;

  const siteName = siteSettings.siteName || 'GAMEWORLD';
  const hasLogoUrl = Boolean(siteSettings.logoUrl && isSafeAssetOrHttpsUrl(siteSettings.logoUrl));

  return (
    <div className="min-h-screen flex flex-col bg-[#060913] text-slate-100 relative">
      <OfflineIndicator />
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-40 h-[68px] border-b border-purple-900/40 bg-[#120a22]/95 backdrop-blur-md shadow-lg">
        <div className="mx-auto flex h-full max-w-[1320px] items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2.5 font-display text-xl font-extrabold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-md"
          >
            {hasLogoUrl ? (
              <img
                src={siteSettings.logoUrl}
                alt={siteName}
                referrerPolicy="no-referrer"
                className="h-8 w-8 rounded-xl object-cover shadow-md"
              />
            ) : (
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-orange-500 via-pink-500 to-purple-600 text-white shadow-md font-black text-sm">
                GW
              </span>
            )}
            <span className="bg-gradient-to-r from-white via-slate-100 to-purple-200 bg-clip-text text-transparent">
              {siteName}
            </span>
          </Link>

          {/* Zone 2: 5 Concise Nav Links (Desktop) */}
          <nav
            aria-label="Main navigation"
            className="hidden md:flex items-center gap-7 overflow-x-auto"
          >
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/games" className={navLinkClass}>
              All Games
            </NavLink>
            <NavLink to="/categories" className={navLinkClass}>
              Categories
            </NavLink>
            <NavLink to="/new" className={navLinkClass}>
              New Games
            </NavLink>
            <NavLink to="/popular" className={navLinkClass}>
              Popular Games
            </NavLink>
          </nav>

          {/* Zone 3: Primary Controls (Search + PWA Install + Login/Profile) */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <PWAInstallButton />
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search games"
              aria-expanded={searchOpen}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-purple-800/60 bg-[#1c1036] text-purple-200 hover:border-cyan-400 hover:text-white transition-all shadow-sm"
            >
              <Search className="h-4 w-4" />
            </button>

            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((v) => !v)}
                  aria-expanded={accountMenuOpen}
                  className="hidden sm:inline-flex h-10 items-center gap-2 rounded-xl border border-purple-800/60 bg-[#1c1036] px-4 text-sm font-bold text-white hover:border-cyan-400 transition-all whitespace-nowrap shrink-0 shadow-sm"
                >
                  <User className="h-4 w-4 text-emerald-400" />
                  <span className="max-w-[130px] truncate">
                    {userProfile?.displayName || user.displayName || 'Profile'}
                  </span>
                </button>

                {accountMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-56 rounded-2xl border border-purple-900 bg-[#160d2b] p-2 shadow-2xl backdrop-blur-lg"
                  >
                    <Link
                      to="/profile"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-purple-100 hover:bg-purple-900/50 hover:text-white transition-colors"
                    >
                      <User className="h-4 w-4 text-cyan-400" />
                      My Profile
                    </Link>
                    <Link
                      to="/favorites"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-purple-100 hover:bg-purple-900/50 hover:text-white transition-colors"
                    >
                      <Heart className="h-4 w-4 text-emerald-400" />
                      Favorites
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-bold text-emerald-300 hover:bg-emerald-500/15 transition-colors"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        Admin Console
                      </Link>
                    )}
                    <div className="my-1 border-t border-purple-900/60" />
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold text-rose-300 hover:bg-rose-500/15 transition-colors"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="hidden sm:inline-flex h-10 items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 px-5 text-sm font-bold text-white shadow-lg hover:opacity-95 transition-all whitespace-nowrap shrink-0"
              >
                Sign In
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-purple-800/60 bg-[#1c1036] text-white md:hidden shadow-sm"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-b border-purple-900/60 bg-[#160d2b] px-4 py-3.5 shadow-lg">
            <form
              onSubmit={handleSearchSubmit}
              className="mx-auto flex max-w-[720px] items-center gap-2.5"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-purple-300" />
                <input
                  type="search"
                  autoFocus
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search games by title, tag, or category..."
                  className="h-11 w-full rounded-2xl border border-purple-800 bg-[#0d071c] pl-10 pr-4 text-sm text-white placeholder-purple-300/70 focus:border-cyan-400 focus:outline-none shadow-inner"
                />
              </div>
              <button
                type="submit"
                className="h-11 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 px-6 text-sm font-bold text-white shadow-lg hover:opacity-95 transition-all whitespace-nowrap shrink-0"
              >
                Search
              </button>
            </form>
          </div>
        )}

        {/* Compact Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="border-b border-purple-900/60 bg-[#160d2b] px-4 py-5 md:hidden shadow-2xl">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
              {[
                { to: '/', label: 'Home' },
                { to: '/games', label: 'All Games' },
                { to: '/categories', label: 'Categories' },
                { to: '/new', label: 'New Games' },
                { to: '/popular', label: 'Popular Games' },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex h-12 items-center rounded-xl px-4 text-sm font-bold text-purple-100 hover:bg-purple-900/50 hover:text-white"
                >
                  {item.label}
                </Link>
              ))}
              <div className="my-2 border-t border-purple-900/60" />
              {user ? (
                <>
                  <Link
                    to="/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex h-12 items-center gap-3 rounded-xl px-4 text-sm font-bold text-purple-100 hover:bg-purple-900/50"
                  >
                    <User className="h-4 w-4 text-cyan-400" />
                    Profile
                  </Link>
                  <Link
                    to="/favorites"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex h-12 items-center gap-3 rounded-xl px-4 text-sm font-bold text-purple-100 hover:bg-purple-900/50"
                  >
                    <Heart className="h-4 w-4 text-emerald-400" />
                    Favorites
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex h-12 items-center gap-3 rounded-xl px-4 text-sm font-bold text-emerald-300 hover:bg-emerald-500/15"
                    >
                      <ShieldCheck className="h-4 w-4" />
                      Admin Console
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex h-12 items-center gap-3 rounded-xl px-4 text-left text-sm font-bold text-rose-300 hover:bg-rose-500/15"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex h-12 items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-sm font-bold text-white shadow-lg"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex h-12 items-center justify-center rounded-xl border border-purple-800 bg-purple-950/60 text-sm font-bold text-purple-200"
                  >
                    Register
                  </Link>
                </div>
              )}
            </nav>
          </div>
        )}
      </header>

      {/* Main Page Content */}
      <main className="flex-1">{children}</main>

      {/* Optional Footer Ad Placement */}
      <div className="bg-[#0f1218] py-4">
        <div className="mx-auto w-full max-w-[1320px] px-4 sm:px-6">
          <AdPlacementSlot slot="footerBanner" />
        </div>
      </div>

      {/* Portal Footer (Dark Charcoal / Black bg-[#0f1218]) */}
      <footer className="border-t border-slate-800 bg-[#0f1218] text-slate-300">
        <div className="mx-auto max-w-[1320px] px-4 py-12 sm:px-6">
          <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
            <div className="max-w-sm">
              <Link to="/" className="font-display text-xl font-extrabold text-white">
                {siteName}
              </Link>
              <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                {siteSettings.tagline || 'Play More. Explore More.'} Curated browser HTML5 games engineered for lightning-fast loading across desktop and mobile devices.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 text-sm">
              <div>
                <h3 className="font-bold text-white">Explore</h3>
                <ul className="mt-4 space-y-2.5 text-slate-300">
                  <li>
                    <Link to="/games" className="hover:text-white transition-colors font-medium">
                      All Games
                    </Link>
                  </li>
                  <li>
                    <Link to="/categories" className="hover:text-white transition-colors font-medium">
                      Categories
                    </Link>
                  </li>
                  <li>
                    <Link to="/new" className="hover:text-white transition-colors font-medium">
                      New Games
                    </Link>
                  </li>
                  <li>
                    <Link to="/popular" className="hover:text-white transition-colors font-medium">
                      Popular Games
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-bold text-white">Account</h3>
                <ul className="mt-4 space-y-2.5 text-slate-300">
                  <li>
                    <Link to="/favorites" className="hover:text-white transition-colors font-medium">
                      Favorites
                    </Link>
                  </li>
                  <li>
                    <Link to="/profile" className="hover:text-white transition-colors font-medium">
                      Profile
                    </Link>
                  </li>
                  <li>
                    <Link to="/login" className="hover:text-white transition-colors font-medium">
                      Sign In
                    </Link>
                  </li>
                  <li>
                    <Link to="/register" className="hover:text-white transition-colors font-medium">
                      Create Account
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-bold text-white">Portal</h3>
                <ul className="mt-4 space-y-2.5 text-slate-300">
                  <li>
                    <Link to="/about" className="hover:text-white transition-colors font-medium">
                      About GameWorld
                    </Link>
                  </li>
                  <li>
                    <Link to="/contact" className="hover:text-white transition-colors font-medium">
                      Contact
                    </Link>
                  </li>
                  <li>
                    <Link to="/privacy" className="hover:text-white transition-colors font-medium">
                      Privacy Policy
                    </Link>
                  </li>
                  <li>
                    <Link to="/terms" className="hover:text-white transition-colors font-medium">
                      Terms & Conditions
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col gap-4 border-t border-slate-800 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-medium">
              &copy; {new Date().getFullYear()} {siteName}. All rights reserved. International Gaming Portal.
            </p>
            <div className="flex items-center gap-5">
              {siteSettings.socialLinks?.twitter &&
                isSafeExternalHttpsUrl(siteSettings.socialLinks.twitter) && (
                  <a
                    href={siteSettings.socialLinks.twitter}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors font-semibold"
                  >
                    X / Twitter
                  </a>
                )}
              {siteSettings.socialLinks?.discord &&
                isSafeExternalHttpsUrl(siteSettings.socialLinks.discord) && (
                  <a
                    href={siteSettings.socialLinks.discord}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors font-semibold"
                  >
                    Discord
                  </a>
                )}
              {siteSettings.socialLinks?.youtube &&
                isSafeExternalHttpsUrl(siteSettings.socialLinks.youtube) && (
                  <a
                    href={siteSettings.socialLinks.youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors font-semibold"
                  >
                    YouTube
                  </a>
                )}
              {siteSettings.socialLinks?.github &&
                isSafeExternalHttpsUrl(siteSettings.socialLinks.github) && (
                  <a
                    href={siteSettings.socialLinks.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors font-semibold"
                  >
                    GitHub
                  </a>
                )}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
