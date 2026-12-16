import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Send } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { usePortal } from '../context/PortalContext';
import { useToast } from '../context/ToastContext';

export function AboutPage() {
  const { siteSettings } = usePortal();
  return (
    <>
      <SeoHead
        title={`About ${siteSettings.siteName} – GAMEWORLD`}
        description="Learn about GAMEWORLD, our instant-play HTML5 gaming architecture, curation standards, and publisher partnerships."
      />
      <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <h1 className="font-display text-3xl font-bold text-white">About {siteSettings.siteName}</h1>
        <p className="mt-2 text-sm text-emerald-400">{siteSettings.tagline}</p>

        <div className="mt-8 space-y-5 text-sm leading-relaxed text-slate-300">
          <p>
            {siteSettings.siteName} is an instant-play HTML5 browser gaming portal engineered for
            fast loading, responsive touch and keyboard controls, and clean navigation across desktop,
            tablet, and mobile screens.
          </p>
          <p>
            Every title listed in our catalog is either a verified built-in HTML5 original or an
            explicitly authorized external embed from licensed game publishers. All embedded games
            launch inside isolated browser sandbox frames to protect player privacy and device
            security.
          </p>
          <p>
            Visitors can jump straight into any published game without mandatory registration, while
            registered players gain synced favorites and cross-device play history.
          </p>
        </div>

        <div className="mt-8">
          <Link
            to="/games"
            className="inline-flex items-center rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
          >
            Browse All Games
          </Link>
        </div>
      </article>
    </>
  );
}

export function ContactPage() {
  const { siteSettings } = usePortal();
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    showToast('Inquiry prepared. You can also email us directly at the address shown.', 'success');
  };

  return (
    <>
      <SeoHead
        title="Contact – GAMEWORLD"
        description="Contact the GAMEWORLD team regarding game licensing, publisher submissions, or support."
      />
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <h1 className="font-display text-3xl font-bold text-white">Contact Us</h1>
        <p className="mt-2 text-sm text-slate-400">
          For authorized game submissions, publisher partnerships, or player support, reach out via{' '}
          <span className="text-slate-200">{siteSettings.contactEmail || 'support@gameworld.example'}</span>.
        </p>

        {sent ? (
          <div className="mt-8 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-6">
            <h2 className="font-display text-lg font-semibold text-white">Message Recorded</h2>
            <p className="mt-1.5 text-sm text-slate-300">
              Thank you, {name}. Send follow-up attachments directly to{' '}
              <a
                href={`mailto:${siteSettings.contactEmail || 'support@gameworld.example'}?subject=${encodeURIComponent(
                  `GAMEWORLD Inquiry from ${name}`
                )}&body=${encodeURIComponent(message)}`}
                className="font-medium text-emerald-300 underline"
              >
                {siteSettings.contactEmail || 'support@gameworld.example'}
              </a>
              .
            </p>
            <button
              type="button"
              onClick={() => {
                setSent(false);
                setName('');
                setEmail('');
                setMessage('');
              }}
              className="mt-4 rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-200 hover:text-white"
            >
              Send Another Message
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mt-8 space-y-4 rounded-2xl border border-slate-800 bg-[#0b1222] p-6"
          >
            <div>
              <label htmlFor="c-name" className="block text-xs font-medium text-slate-300">
                Your Name
              </label>
              <input
                id="c-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-slate-800 bg-[#070b15] px-3.5 text-sm text-white focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="c-email" className="block text-xs font-medium text-slate-300">
                Email Address
              </label>
              <input
                id="c-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-slate-800 bg-[#070b15] px-3.5 text-sm text-white focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="c-msg" className="block text-xs font-medium text-slate-300">
                Message
              </label>
              <textarea
                id="c-msg"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-800 bg-[#070b15] p-3.5 text-sm text-white focus:border-blue-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-500"
            >
              <Send className="h-4 w-4" />
              Prepare Message
            </button>
          </form>
        )}
      </div>
    </>
  );
}

export function PrivacyPage() {
  return (
    <>
      <SeoHead
        title="Privacy Policy – GAMEWORLD"
        description="Privacy policy detailing how GAMEWORLD handles user accounts, favorites, play history, and embedded HTML5 games."
      />
      <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 space-y-5 text-sm leading-relaxed text-slate-300">
        <h1 className="font-display text-3xl font-bold text-white">Privacy Policy</h1>
        <p className="text-xs text-slate-400">Effective Date: December 15, 2026</p>
        <p>
          GAMEWORLD collects only the information necessary to provide user accounts, saved
          favorites, and recently played game lists. Public visitors may browse and play published
          games without registering an account; guest play history is stored locally in your
          browser.
        </p>
        <h2 className="font-display text-lg font-semibold text-white pt-2">
          1. Account Data & Isolation
        </h2>
        <p>
          When you register using email or Google Sign-In, Firebase Authentication manages your
          credentials securely. Profile records, favorites, and play history stored in Cloud
          Firestore are strictly scoped so only your authenticated account and authorized portal
          administrators can access them.
        </p>
        <h2 className="font-display text-lg font-semibold text-white pt-2">
          2. Embedded Games & Third-Party Partners
        </h2>
        <p>
          Third-party HTML5 games and optional sponsored ad placements operate inside sandboxed
          containers. We prohibit unauthorized forced redirects and inspect external URLs before
          publication.
        </p>
      </article>
    </>
  );
}

export function TermsPage() {
  return (
    <>
      <SeoHead
        title="Terms and Conditions – GAMEWORLD"
        description="Terms and conditions governing use of the GAMEWORLD HTML5 gaming portal."
      />
      <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 space-y-5 text-sm leading-relaxed text-slate-300">
        <h1 className="font-display text-3xl font-bold text-white">Terms & Conditions</h1>
        <p className="text-xs text-slate-400">Effective Date: December 15, 2026</p>
        <p>
          By accessing GAMEWORLD, you agree to use the platform for lawful entertainment purposes and
          respect the intellectual property rights of all game developers and licensed publishers.
        </p>
        <h2 className="font-display text-lg font-semibold text-white pt-2">
          1. Authorized Game Distribution
        </h2>
        <p>
          Only verified portal administrators may publish, modify, or import game records. Embedded
          external titles remain the property of their respective creators and publishers.
        </p>
        <h2 className="font-display text-lg font-semibold text-white pt-2">
          2. Account Conduct
        </h2>
        <p>
          Administrators reserve the right to suspend accounts involved in automated abuse,
          unauthorized scraping, or attempts to bypass platform security controls.
        </p>
      </article>
    </>
  );
}
