"use client";

import { useEffect, useState } from "react";
import { adConsentCopy, isAdConsentLocale } from "@/lib/ad-consent-copy";

type AdsterraFormat = "native" | "320x50" | "160x300" | "160x600" | "300x250" | "728x90" | "responsive";
type Props = { locale: string; format?: AdsterraFormat; sideRails?: boolean };
const STORAGE_KEY = "woori.today.ad-consent.v1";
const config: Record<Exclude<AdsterraFormat, "native" | "responsive">, { key: string; width: number; height: number }> = {
  "320x50": { key: "5c99afad5b4fec7b886ae9536653820b", width: 320, height: 50 },
  "160x300": { key: "2275f7078b04a8999766de3f9a9f8913", width: 160, height: 300 },
  "160x600": { key: "7cd2af2a8c33a7b316e09ee9c24ae1b8", width: 160, height: 600 },
  "300x250": { key: "8b049623042fa710bd2366b3e480ab44", width: 300, height: 250 },
  "728x90": { key: "85bc52915ee337b4c16b98efeed7c609", width: 728, height: 90 },
};

const frameHead = `<meta charset="utf-8">
  <style>html,body{margin:0;background:transparent;overflow:hidden}</style>`;

function adsterraDocument(unit: { key: string; width: number; height: number }) {
  const options = { ...unit, format: "iframe", params: {} };
  return `<!doctype html><html><head>${frameHead}</head><body>
    <script>window.atOptions = ${JSON.stringify(options)};</script>
    <script data-cfasync="false" src="https://bauval.org/22/${unit.key}"></script>
  </body></html>`;
}

const nativeDocument = `<!doctype html><html><head>${frameHead}</head><body>
  <div id="container-393c396c65e1603e9e1b5df41f151b61"></div>
  <script async data-cfasync="false" src="https://bauval.org/21/393c396c65e1603e9e1b5df41f151b61"></script>
</body></html>`;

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

export function Advertising({ locale, format = "native", sideRails = false }: Props) {
  const copy = isAdConsentLocale(locale) ? adConsentCopy[locale] : null;
  const [choice, setChoice] = useState<boolean | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [viewport, setViewport] = useState<{ compact: boolean; mobile: boolean; rails: boolean; ebayRail: SideBannerSize | null } | null>(null);

  useEffect(() => {
    const compact = window.matchMedia("(max-width: 1199px)");
    const mobile = window.matchMedia("(max-width: 767px)");
    const rails = window.matchMedia("(min-width: 1980px)");
    const ebayRail = window.matchMedia("(min-width: 2260px)");
    const ebayRailWide = window.matchMedia("(min-width: 2380px)");
    const ebayRailExtraWide = window.matchMedia("(min-width: 2500px)");
    const update = () => {
      let sideBanner: SideBannerSize | null = null;
      if (sideRails && ebayRail.matches) {
        sideBanner = { width: 300, height: 600 };
        if (ebayRailWide.matches) sideBanner = { width: 360, height: 660 };
        if (ebayRailExtraWide.matches) sideBanner = { width: 420, height: 720 };
      }
      setViewport({ compact: compact.matches, mobile: mobile.matches, rails: sideRails && rails.matches, ebayRail: sideBanner });
    };
    const timer = window.setTimeout(update, 0);
    compact.addEventListener("change", update);
    mobile.addEventListener("change", update);
    rails.addEventListener("change", update);
    ebayRail.addEventListener("change", update);
    ebayRailWide.addEventListener("change", update);
    ebayRailExtraWide.addEventListener("change", update);
    return () => {
      window.clearTimeout(timer);
      compact.removeEventListener("change", update);
      mobile.removeEventListener("change", update);
      rails.removeEventListener("change", update);
      ebayRail.removeEventListener("change", update);
      ebayRailWide.removeEventListener("change", update);
      ebayRailExtraWide.removeEventListener("change", update);
    };
  }, [sideRails]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        setChoice(saved !== "deny");
      } catch {
        setChoice(false);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const isNarrow = viewport?.compact ?? true;
  const hasRailSpace = viewport?.rails ?? false;
  const selectedFormat = viewport?.mobile
    ? "320x50"
    : format === "responsive"
      ? (isNarrow ? "320x50" : "728x90")
      : format;

  if (!copy) return null;

  const saveChoice = (allow: boolean) => {
    try { window.localStorage.setItem(STORAGE_KEY, allow ? "allow" : "deny"); } catch { /* Session remains denied if storage is unavailable. */ }
    setChoice(allow);
    setShowSettings(false);
  };

  return (
    <>
      {choice === true && sideRails && hasRailSpace && (
        <iframe
          title={`Adsterra · ${copy.ad}`}
          sandbox="allow-scripts"
          srcDoc={adsterraDocument(config["160x300"])}
          style={{ position: "absolute", top: 96, left: "calc((100% - 1600px) / 2 - 176px)", border: 0, width: 160, height: 300, colorScheme: "normal" }}
        />
      )}
      {choice === true && viewport?.ebayRail && (
        <aside aria-label={`eBay Partner Network · ${copy.ad}`} style={{ position: "absolute", top: 96, right: `calc((100% - 1600px) / 2 - ${viewport.ebayRail.width + 16}px)`, width: viewport.ebayRail.width }}>
          <p style={{ margin: "0 0 0.35rem", fontSize: "0.75rem", textAlign: "center" }}>{copy.ad}</p>
          <iframe
            title={`eBay Partner Network · ${copy.ad}`}
            sandbox="allow-scripts"
            srcDoc={ebayDocument(false, viewport.ebayRail)}
            style={{ border: 0, colorScheme: "normal", width: viewport.ebayRail.width, height: viewport.ebayRail.height }}
          />
        </aside>
      )}
      {choice === true && viewport && (
        <aside className="mx-auto my-8 flex w-full max-w-[960px] flex-col items-center gap-3 px-3" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.75rem", width: "100%", maxWidth: "960px", margin: "0.75rem auto", padding: 0, boxSizing: "border-box", minWidth: 0, overflow: "hidden" }} aria-label={copy.ad}>
          <p className="text-center text-xs" style={{ margin: 0, textAlign: "center", fontSize: "0.75rem" }}>{copy.ad}</p>
          <iframe
            title={`eBay Partner Network · ${copy.ad}`}
            sandbox="allow-scripts"
            srcDoc={ebayDocument(isNarrow)}
            style={{ border: 0, colorScheme: "normal", width: isNarrow ? 300 : 900, height: isNarrow ? 250 : 220, maxWidth: "100%" }}
          />
          {(!sideRails || !hasRailSpace) && (selectedFormat === "native" ? (
            <iframe
              title={`Adsterra · ${copy.ad}`}
              sandbox="allow-scripts"
              srcDoc={nativeDocument}
              style={{ border: 0, colorScheme: "normal", width: "100%", height: 250 }}
            />
          ) : (
            <iframe
              key={selectedFormat}
              title={`Adsterra · ${copy.ad}`}
              sandbox="allow-scripts"
              srcDoc={adsterraDocument(config[selectedFormat])}
              style={{ border: 0, colorScheme: "normal", width: config[selectedFormat].width, height: config[selectedFormat].height, maxWidth: "100%" }}
            />
          ))}
        </aside>
      )}

      <div className="mx-auto my-3 flex max-w-[960px] justify-end px-3" style={{ position: "fixed", zIndex: 999, right: "0.75rem", bottom: "0.5rem" }}>
        <button type="button" onClick={() => setShowSettings((value) => !value)} className="rounded border border-current px-3 py-1 text-sm" style={{ border: "1px solid #6b7280", borderRadius: "0.375rem", background: "white", color: "#111827", padding: "0.35rem 0.75rem", fontSize: "0.875rem" }}>{copy.manage}</button>
      </div>
      {showSettings && <section className="mx-auto my-3 w-[min(94%,760px)] rounded-lg border border-gray-300 bg-white p-4 text-sm text-gray-900 shadow" style={{ position: "fixed", zIndex: 1000, right: "0.75rem", bottom: "3.5rem", maxWidth: "min(94vw, 760px)", width: "min(94vw, 760px)", border: "1px solid #aab2bd", borderRadius: "0.6rem", background: "#fff", color: "#111827", padding: "1rem", boxShadow: "0 8px 30px #0004" }} aria-label={copy.cookiesTitle}>
        <h2 className="font-semibold">{copy.cookiesTitle}</h2><p className="my-2 leading-6">{copy.cookiesBody}</p>
        <div className="flex flex-wrap gap-3"><button type="button" onClick={() => saveChoice(true)} className="rounded bg-blue-700 px-3 py-2 text-white">{copy.accept}</button><button type="button" onClick={() => saveChoice(false)} className="rounded border border-gray-500 px-3 py-2">{copy.reject}</button></div>
      </section>}
    </>
  );
}
