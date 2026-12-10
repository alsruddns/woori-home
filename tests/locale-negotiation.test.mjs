import test from "node:test";
import assert from "node:assert/strict";
import { negotiateLocale } from "../src/lib/locale-negotiation.mjs";

test("Accept-Language selects the highest-ranked supported locale", () => {
  assert.equal(negotiateLocale("fr-CA,fr;q=0.9,en;q=0.8"), "en");
  assert.equal(negotiateLocale("ja-JP;q=0.7,ko;q=0.9"), "ko");
  assert.equal(negotiateLocale("th-TH,th;q=0.8"), "th");
  assert.equal(negotiateLocale("en-GB,en;q=0.8"), "en");
});

test("Chinese region and script preferences use the open Simplified Chinese route", () => {
  assert.equal(negotiateLocale("zh-TW,zh;q=0.8"), "zh");
  assert.equal(negotiateLocale("zh-Hans-CN,zh;q=0.8"), "zh");
});

test("unsupported browser languages fall back to Korean", () => {
  assert.equal(negotiateLocale("ru-RU,pt-BR;q=0.9"), "ko");
  assert.equal(negotiateLocale("ar,fr;q=0.8"), "ko");
  assert.equal(negotiateLocale("es-ES,en;q=0.8"), "en");
  assert.equal(negotiateLocale("en;q=0.5", "fr"), "en");
  assert.equal(negotiateLocale("*"), "ko");
});
