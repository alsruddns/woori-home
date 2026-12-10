"use client";

import { createPortal } from "react-dom";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { adConsentCopy, isAdConsentLocale } from "@/lib/ad-consent-copy";

type BannerUnit = { key: string; width: number; height: number };

const mobileAdsterra: BannerUnit = { key: "5c99afad5b4fec7b886ae9536653820b", width: 320, height: 50 };
const sideAdsterra: BannerUnit = { key: "2275f7078b04a8999766de3f9a9f8913", width: 160, height: 300 };

const frameHead = `<meta charset="utf-8">
  <style>html,body{margin:0;background:transparent;overflow:hidden}</style>`;

function adsterraDocument(unit: { key: string; width: number; height: number }) {
  const options = { ...unit, format: "iframe", params: {} };
  return `<!doctype html><html><head>${frameHead}<base target="_blank"></head><body>
    <script>window.atOptions = ${JSON.stringify(options)};</script>
    <script data-cfasync="false" src="https://bauval.org/22/${unit.key}"></script>
  </body></html>`;
}

type SideBannerSize = { width: number; height: number };

function ebayDocument(isNarrow: boolean, side?: SideBannerSize) {
  const placement = side
    ? "001751c43077706ba58761c2"
    : isNarrow
      ? "001703c5f3b254566c8e0f4b"
      : "0017039e9409526e23797c75";
  const unit = `<ins class="epn-placement" data-config-id="${placement}"></ins>`;
  return `<!doctype html><html><head>${frameHead}
    <script async src="https://epnt.ebay.com/static/epn-smart-tools.js"></script>
  </head><body>
    ${side ? `<div style="width:${side.width}px;height:${side.height}px">${unit}</div>` : unit}
  </body></html>`;
}

const layoutCss = `
  .woori-ad-grid{margin-inline:auto;max-width:2048px;min-width:0}
  .woori-ad-center{min-width:0}
  .woori-ad-rails{display:grid;grid-template-columns:160px minmax(0,1fr) 300px;gap:16px;padding-inline:12px;align-items:start}
  .woori-ad-rail{position:sticky;top:88px;margin:24px 0 0;min-width:0;align-self:start;max-height:calc(100dvh - 104px);overflow:auto;scrollbar-width:thin}
  .woori-ad-top{display:grid;justify-items:center;gap:8px;margin:12px auto;max-width:960px;min-width:0}
  .woori-ad-top iframe,.woori-ad-rail iframe{display:block;max-width:100%;border:0;color-scheme:normal}
  .woori-service-workspace{box-sizing:border-box;margin-inline:auto;width:100%;max-width:1600px;min-width:0}
  @media(min-width:1200px){.woori-service-workspace{grid-template-columns:256px minmax(0,1fr);gap:28px}}
  @media print{.woori-ad-top,.woori-ad-rail{display:none!important}.woori-ad-grid{display:block!important;padding:0}}
`;

export function AdvertisingLayout({ locale, children }: { locale: string; children: ReactNode }) {
  const copy = isAdConsentLocale(locale) ? adConsentCopy[locale] : null;
  const [sideBanner, setSideBanner] = useState<SideBannerSize | null>(null);

  useEffect(() => {
    if (!copy) return;
    const desktop = window.matchMedia("(min-width: 1200px)");
    const wide = window.matchMedia("(min-width: 1800px)");
    const extra = window.matchMedia("(min-width: 2100px)");
    const update = () => setSideBanner(!desktop.matches ? null : extra.matches
      ? { width: 420, height: 720 }
      : wide.matches ? { width: 360, height: 660 } : { width: 300, height: 600 });
    const timer = window.setTimeout(update, 0);
    const queries = [desktop, wide, extra];
    for (const query of queries) query.addEventListener("change", update);
    return () => {
      window.clearTimeout(timer);
      for (const query of queries) query.removeEventListener("change", update);
    };
  }, [copy]);

  const showRails = Boolean(copy && sideBanner);
  return (
    <div
      className={showRails ? "woori-ad-grid woori-ad-rails" : "woori-ad-grid"}
      style={sideBanner ? { gridTemplateColumns: `160px minmax(0,1fr) ${sideBanner.width}px` } : undefined}
    >
      <style>{layoutCss}</style>
      {showRails && copy && (
        <aside className="woori-ad-rail" aria-label={copy.ad}>
          <iframe title={`Adsterra · ${copy.ad}`} sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation" srcDoc={adsterraDocument(sideAdsterra)} width={160} height={300} />
        </aside>
      )}
      <div className="woori-ad-center">{children}</div>
      {showRails && copy && sideBanner && (
        <aside className="woori-ad-rail" aria-label={copy.ad}>
          <p style={{ margin: "0 0 0.35rem", fontSize: "0.75rem", textAlign: "center" }}>{copy.ad}</p>
          <iframe title={`eBay Partner Network · ${copy.ad}`} sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation" srcDoc={ebayDocument(false, sideBanner)} width={sideBanner.width} height={sideBanner.height} />
        </aside>
      )}
    </div>
  );
}

export function Advertising({ locale }: { locale: string }) {
  const copy = isAdConsentLocale(locale) ? adConsentCopy[locale] : null;
  const anchor = useRef<HTMLSpanElement>(null);
  const area = useRef<HTMLElement>(null);
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const [width, setWidth] = useState(0);
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    const seed = anchor.current;
    if (!seed) return;
    const scope = seed.closest("main") ?? seed.parentElement?.closest(".woori-ad-center") ?? seed.parentElement;
    if (!scope) return;
    const host = document.createElement("div");
    const place = () => {
      const heading = scope.querySelector("h1");
      if (!heading) return;
      const description = heading.nextElementSibling;
      const intro = description?.matches("p") ? description : heading;
      const end = intro.nextElementSibling?.matches("p") ? intro.nextElementSibling : intro;
      if (end.nextElementSibling !== host) end.after(host);
      setTarget(host);
    };
    place();
    const observer = new MutationObserver(place);
    observer.observe(scope, { childList: true, subtree: true });
    return () => { observer.disconnect(); host.remove(); };
  }, [copy]);

  useEffect(() => {
    if (!area.current || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      setWidth(entry.contentRect.width);
      setMobile(window.innerWidth <= 767);
    });
    observer.observe(area.current);
    return () => observer.disconnect();
  }, [copy, target]);

  if (!copy) return null;
  const compact = width < 900;

  const ebayWidth = compact ? 300 : 900;
  const ebayHeight = compact ? 250 : 220;
  const adScale = Math.min(1, width / ebayWidth);
  const mobileScale = Math.min(1, width / mobileAdsterra.width);

  return (
    <>
      <span ref={anchor} hidden />
      {target && createPortal(
        <aside ref={area} className="woori-ad-top" aria-label={copy.ad}>
          <style>{layoutCss}</style>
          {width > 0 && (
            <>
              <p style={{ margin: 0, fontSize: "0.75rem" }}>{copy.ad}</p>
              <div style={{ width: ebayWidth * adScale, height: ebayHeight * adScale, overflow: "hidden" }}>
                <iframe title={`eBay Partner Network · ${copy.ad}`} sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation" srcDoc={ebayDocument(compact)} width={ebayWidth} height={ebayHeight} style={{ maxWidth: "none", transform: `scale(${adScale})`, transformOrigin: "top left" }} />
              </div>
              {mobile && (
                <div style={{ width: mobileAdsterra.width * mobileScale, height: mobileAdsterra.height * mobileScale, overflow: "hidden" }}>
                  <iframe title={`Adsterra · ${copy.ad}`} sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation" srcDoc={adsterraDocument(mobileAdsterra)} width={mobileAdsterra.width} height={mobileAdsterra.height} style={{ maxWidth: "none", transform: `scale(${mobileScale})`, transformOrigin: "top left" }} />
                </div>
              )}
            </>
          )}
        </aside>, target)}
    </>
  );
}
