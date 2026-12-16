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

    if (placement.scriptUrl.includes('856df2eb6908747753a717130d509de4')) {
      const script = document.createElement('script');
      script.src = placement.scriptUrl;
      script.async = true;
      script.setAttribute('data-cfasync', 'false');
      script.setAttribute('fetchpriority', 'high');

      const div = document.createElement('div');
      div.id = 'container-856df2eb6908747753a717130d509de4';
      container.appendChild(div);
      container.appendChild(script);
    } else {
      const win = window as unknown as Record<string, unknown>;
      const isBanner300 = placement.scriptUrl.includes('74952d1ed977fa3035dbb957459db7eb');
      win.atOptions = {
        key: isBanner300 ? '247248a16c8ede1baa1a5843460884f4' : 'cad7e870e7207bc6d1e882cabbf70153',
        format: 'iframe',
        height: placement.height || (isBanner300 ? 250 : 50),
        width: placement.width || (isBanner300 ? 300 : 320),
        params: {},
      };

      const script = document.createElement('script');
      script.src = placement.scriptUrl;
      script.async = true;
      script.setAttribute('data-cfasync', 'false');
      container.appendChild(script);
    }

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
          className="flex w-full max-w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-slate-800/80 bg-[#0b1120] p-3 shadow-lg"
          style={{
            maxWidth: `${Math.max(300, placement.width || 320)}px`,
          }}
        >
          <span className="mb-2 text-[11px] font-medium text-slate-500">
            {placement.label || 'Sponsored'}
          </span>

          {hasValidScriptUrl ? (
            <div ref={scriptHostRef} className="min-h-[50px] w-full flex items-center justify-center overflow-hidden" />
          ) : hasValidAdUrl ? (
            <iframe
              title={placement.label || 'Sponsored Banner'}
              src={placement.adUrl}
              width={placement.width || 320}
              height={placement.height || 50}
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
