"use client";

import { useEffect, useState } from "react";
import { adConsentCopy, isAdConsentLocale } from "@/lib/ad-consent-copy";

type AdsterraFormat = "native" | "320x50" | "160x600" | "300x250" | "728x90" | "responsive";
type Props = { locale: string; format?: AdsterraFormat };
const STORAGE_KEY = "woori.today.ad-consent.v1";
const config: Record<Exclude<AdsterraFormat, "native" | "responsive">, { key: string; width: number; height: number }> = {
  "320x50": { key: "5c99afad5b4fec7b886ae9536653820b", width: 320, height: 50 },
  "160x600": { key: "7cd2af2a8c33a7b316e09ee9c24ae1b8", width: 160, height: 600 },
  "300x250": { key: "8b049623042fa710bd2366b3e480ab44", width: 300, height: 250 },
  "728x90": { key: "85bc52915ee337b4c16b98efeed7c609", width: 728, height: 90 },
};

export function Advertising({ locale, format = "native" }: Props) {
  const copy = isAdConsentLocale(locale) ? adConsentCopy[locale] : null;
  const [choice, setChoice] = useState<boolean | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [isNarrow, setIsNarrow] = useState(true);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const update = () => setIsNarrow(media.matches);
    const timer = window.setTimeout(update, 0);
    media.addEventListener("change", update);
    return () => { window.clearTimeout(timer); media.removeEventListener("change", update); };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved === "allow" || saved === "deny") setChoice(saved === "allow");
        else setChoice(false);
      } catch {
        setChoice(false);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!copy || choice !== true) return;
    const scripts: HTMLScriptElement[] = [];
    const addScript = (src: string, id: string, attrs: Record<string, string> = {}) => {
      if (document.getElementById(id)) return;
      const script = document.createElement("script");
      script.id = id;
      script.src = src;
      script.async = true;
      for (const [key, value] of Object.entries(attrs)) script.setAttribute(key, value);
      document.body.appendChild(script);
      scripts.push(script);
    };

    const selectedFormat = format === "responsive" ? (isNarrow ? "320x50" : "728x90") : format;
    if (selectedFormat === "native") {
      addScript("https://bauval.org/21/393c396c65e1603e9e1b5df41f151b61", "adsterra-native-banner", { "data-cfasync": "false", fetchpriority: "high" });
    } else {
      const unit = config[selectedFormat];
      const options = document.createElement("script");
      options.id = `adsterra-options-${unit.key}`;
      options.text = `atOptions = { key: '${unit.key}', format: 'iframe', height: ${unit.height}, width: ${unit.width}, params: {} };`;
      document.body.appendChild(options);
      scripts.push(options);
      addScript(`https://bauval.org/22/${unit.key}`, `adsterra-banner-${unit.key}`, { "data-cfasync": "false" });
    }
    addScript("https://epnt.ebay.com/static/epn-smart-tools.js", "ebay-epn-smart-tools");

    return () => {
      for (const script of scripts) script.remove();
      document.querySelectorAll("#container-393c396c65e1603e9e1b5df41f151b61, .epn-placement").forEach((node) => node.replaceChildren());
      document.querySelectorAll("iframe").forEach((frame) => {
        if (frame.src.includes("bauval.org") || frame.src.includes("ebay")) frame.remove();
      });
    };
  }, [choice, copy, format, isNarrow]);

  if (!copy) return null;

  const saveChoice = (allow: boolean) => {
    try { window.localStorage.setItem(STORAGE_KEY, allow ? "allow" : "deny"); } catch { /* Session remains denied if storage is unavailable. */ }
    setChoice(allow);
    setShowSettings(false);
    if (!allow && choice === true) window.location.reload();
  };

  return (
    <>
      {choice === true && (
        <aside className="mx-auto my-8 flex w-full max-w-[960px] flex-col items-center gap-3 px-3" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.75rem", width: "100%", maxWidth: "960px", margin: "2rem auto", padding: "0 0.75rem" }} aria-label={copy.ad}>
          <style>{".epn-mobile{display:none!important}@media(max-width:767px){.epn-desktop{display:none!important}.epn-mobile{display:flex!important}}"}</style>
          {format === "native" ? <div id="container-393c396c65e1603e9e1b5df41f151b61" className="w-full" style={{ width: "100%" }} /> : (() => { const selectedFormat = format === "responsive" ? (isNarrow ? "320x50" : "728x90") : format; return <div id={`container-${config[selectedFormat].key}`} className="mx-auto max-w-full" style={{ width: config[selectedFormat].width, maxWidth: "100%", minHeight: config[selectedFormat].height }} />; })()}
          <p className="text-center text-xs" style={{ margin: 0, textAlign: "center", fontSize: "0.75rem" }}>{copy.ad}</p>
          <p className="text-center text-xs" style={{ margin: 0, textAlign: "center", fontSize: "0.75rem" }}>{copy.affiliate}</p>
          <div className="epn-desktop hidden w-full max-w-[900px] justify-center md:flex" style={{ display: "flex", width: "100%", maxWidth: "900px", justifyContent: "center" }}><ins className="epn-placement" data-config-id="0017039e9409526e23797c75" /></div>
          <div className="epn-mobile flex w-[300px] max-w-full justify-center md:hidden" style={{ display: "none", width: "300px", maxWidth: "100%", justifyContent: "center" }}><ins className="epn-placement" data-config-id="001703c5f3b254566c8e0f4b" /></div>
        </aside>
      )}

      {choice === null && <div className="mx-auto my-6 w-[min(94%,760px)] rounded-xl border border-gray-300 bg-white p-5 text-gray-900 shadow-lg" style={{ position: "fixed", zIndex: 1000, left: "3%", right: "3%", bottom: "4.5rem", maxHeight: "80vh", overflow: "auto", width: "94%", maxWidth: "760px", margin: "1.5rem auto", border: "1px solid #aab2bd", borderRadius: "0.75rem", background: "#fff", color: "#111827", padding: "1.25rem", boxShadow: "0 8px 30px #0004" }} role="region" aria-labelledby="ad-consent-title">
        <h2 id="ad-consent-title" className="mb-2 text-lg font-semibold">{copy.title}</h2>
        <p className="mb-4 text-sm leading-6">{copy.body}</p>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={() => saveChoice(true)} className="rounded-md bg-blue-700 px-4 py-2 font-medium text-white" style={{ border: 0, borderRadius: "0.375rem", background: "#1d4ed8", color: "white", padding: "0.6rem 1rem", fontWeight: 600 }}>{copy.accept}</button>
          <button type="button" onClick={() => saveChoice(false)} className="rounded-md border border-gray-500 px-4 py-2 font-medium" style={{ border: "1px solid #6b7280", borderRadius: "0.375rem", background: "white", color: "#111827", padding: "0.6rem 1rem", fontWeight: 600 }}>{copy.reject}</button>
          <a className="self-center underline" href={`/${locale}/privacy`}>{copy.privacy}</a>
        </div>
        <p className="mt-3 text-xs leading-5">{copy.thirdPartyBody} <a href="https://adsterra.com/privacy-policy-managed" target="_blank" rel="noreferrer">Adsterra</a> · <a href="https://partnernetwork.ebay.com/page/network-agreement" target="_blank" rel="noreferrer">eBay Partner Network</a></p>
      </div>}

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
