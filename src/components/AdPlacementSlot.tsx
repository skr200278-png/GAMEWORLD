import { useEffect, useRef } from 'react';
import { ExternalLink } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { isSafeExternalHttpsUrl } from '../lib/validation';

type PlacementSlot = 'homeBanner' | 'betweenSections' | 'gamePageBanner' | 'footerBanner';

export function AdPlacementSlot({
  slot,
  showSmartlink = false,
}: {
  slot: PlacementSlot;
  showSmartlink?: boolean;
}) {
  const { siteSettings } = usePortal();
  const scriptHostRef = useRef<HTMLDivElement | null>(null);

  const adsEnabled = Boolean(siteSettings.adsEnabled);
  const config = siteSettings.adConfig;
  const placement = config?.[slot];
  const hasValidAdUrl = placement ? isSafeExternalHttpsUrl(placement.adUrl) : false;
  const hasValidScriptUrl = placement ? isSafeExternalHttpsUrl(placement.scriptUrl) : false;
  const activePlacement = Boolean(
    adsEnabled && placement?.enabled && (hasValidAdUrl || hasValidScriptUrl)
  );

  const smartlink = config?.smartlink;
  const activeSmartlink = Boolean(
    showSmartlink && adsEnabled && smartlink?.enabled && isSafeExternalHttpsUrl(smartlink.url)
  );

  useEffect(() => {
    const container = scriptHostRef.current;
    if (!container) return;
    container.innerHTML = '';

    if (!activePlacement || !placement || !hasValidScriptUrl) return;

    const script = document.createElement('script');
    script.src = placement.scriptUrl;
    script.async = true;
    script.referrerPolicy = 'no-referrer-when-downgrade';
    container.appendChild(script);

    return () => {
      container.innerHTML = '';
    };
  }, [activePlacement, hasValidScriptUrl, placement]);

  if (!activePlacement && !activeSmartlink) {
    return null;
  }

  return (
    <aside
      aria-label="Sponsored content"
      className="my-6 flex flex-col items-center justify-center gap-3"
    >
      {activePlacement && placement && (
        <div
          className="flex w-full max-w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-slate-800/80 bg-[#0b1120] p-3"
          style={{
            maxWidth: `${Math.max(300, placement.width || 728)}px`,
          }}
        >
          <span className="mb-2 text-[11px] font-medium text-slate-500">
            {placement.label || 'Sponsored'}
          </span>

          {hasValidScriptUrl ? (
            <div ref={scriptHostRef} className="min-h-[60px] w-full flex items-center justify-center" />
          ) : hasValidAdUrl ? (
            <iframe
              title={placement.label || 'Sponsored Banner'}
              src={placement.adUrl}
              width={placement.width || 728}
              height={placement.height || 90}
              sandbox="allow-scripts allow-popups"
              referrerPolicy="no-referrer-when-downgrade"
              loading="lazy"
              className="max-w-full border-0 rounded-lg"
            />
          ) : null}
        </div>
      )}

      {activeSmartlink && smartlink && (
        <a
          href={smartlink.url}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-[#0d1424] px-4 py-2 text-xs font-medium text-slate-300 hover:border-blue-500/40 hover:text-white transition-colors"
        >
          <span>{smartlink.label || 'Sponsored Partner Offer'}</span>
          <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
        </a>
      )}
    </aside>
  );
}
