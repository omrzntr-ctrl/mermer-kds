"use strict";
const V = globalThis.KDS_VERI, M = KDSMotor(V), $ = s => document.querySelector(s), DEPO = "kds-kayitlar", BOS = "Belirtilmedi";
const iki = n => String(n).padStart(2, "0"), bugun = () => { const d = new Date(); return `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`; };
const sayi = (x, b = 2) => x.toFixed(b).replace(".", ","), yuzde = (x, b = 1) => "%" + sayi(100 * x, b), binlik = n => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
const tarihYaz = t => t.split("-").reverse().join("."), SIMGE = { "Kırmızı": "🔴", "Sarı": "🟡", "Yeşil": "🟢" };
const HAVA = { "Kuru": "Yağışsız", "Yağmurlu": "Yağmurlu", "Karlı": "Karlı" };
const SIC = { "0 °C altı": "Dondurucu (0 °C altı)", "0-9 °C": "Soğuk (0–9 °C)", "10-19 °C": "Serin (10–19 °C)", "20-27 °C": "Ilık (20–27 °C)", "28 °C ve üstü": "Sıcak (28 °C ve üstü)" };
const SURE = ["0-2. Saat", "2-4. Saat", "4-6. Saat", "6-8. Saat", "8+ Saat"], KA = { VARDIYA: "Vardiya", GUN: "Gün", HAVA: "Hava", SICAKLIK: "Sıcaklık" };
const yeniG = () => ({ IS: "Blok sayalama", VARDIYA: "1. vardiya sabah", MESAI_DILIMI: "0-2. Saat", FAZLA_MESAI: "Yok", SICAKLIK: null, MESLEK: null, YAS: null, MESLEKI_EGITIM: null, ISG_EGITIM: null, IL: null, MERMER: null });
const D = { sekme: "kosul", acilis: bugun(), tarih: bugun(), hava: null, g: yeniG(), dur: {}, isbasi: new Set(), calisan: 1 };

function h(ad, oz = {}, ...cocuk) {        // metin daima metin düğümü olarak eklenir
  const e = document.createElement(ad);
  for (const [k, v] of Object.entries(oz)) k.startsWith("on") ? e.addEventListener(k.slice(2), v) : k in e && k !== "list" ? e[k] = v : e.setAttribute(k, v);
  e.append(...cocuk.flat().filter(x => x != null && x !== false)); return e;
}
const liste = L => h("ul", {}, L.map(x => h("li", {}, x)));
function bildir(metin, dugme, is) { const b = $("#bildirim"); b.replaceChildren(metin, ...(dugme ? [h("button", { onclick: is }, dugme)] : [])); b.hidden = false; clearTimeout(bildir.t); if (!dugme) bildir.t = setTimeout(() => b.hidden = true, 5000); }
const G = () => ({ ...D.g, ...M.tarihten(D.tarih) });
function sonuc() { const g = G(), L = M.isbasi(g.IS), eksik = L.filter(x => !D.isbasi.has(x)).length; return { g, eksik, ...M.duzey(g.IS, D.dur, eksik) }; }
function kontrolSil(neden) { const v = Object.keys(D.dur).length || D.isbasi.size; D.dur = {}; D.isbasi = new Set(); D.son = D.once = null; if (v && neden) bildir(neden); }

function secim(ad, deger, sec, degis, bos = true) {
  return h("label", { className: "alan" }, ad, h("select", { onchange: e => { degis(e.target.value || null); ciz(); } },
    bos && h("option", { value: "", selected: deger == null }, BOS), sec.map(([d, y]) => h("option", { value: d, selected: d === deger }, y))));
}
const acikYaz = S => yuzde(S.acik.eksik / S.acik.toplam, 0);
const duz = L => L.map(x => [x, x]);

const EKRAN = {
  kosul() {
    const s = G(), alan = (v, L = duz(M.secenek(v))) => secim(V.degiskenler[v], D.g[v], L, x => D.g[v] = x);
    const isler = [...M.secenek("IS")].sort((a, b) => a.localeCompare(b, "tr"));
    return [h("h2", {}, "Bugünkü iş ve koşullar"),
      secim("Yapılan iş", D.g.IS, duz(isler), x => { D.g.IS = x; kontrolSil("İş değişti; kontrol listesi sıfırlandı."); }, false),
      h("label", { className: "alan" }, "Tarih", h("input", { type: "date", value: D.tarih, required: true, onchange: e => { if (e.target.value) { D.tarih = e.target.value; kontrolSil("Tarih değişti; kontrol listesi sıfırlandı."); } ciz(); } })),
      h("p", { className: "not" }, `${s.GUN}, ${s.MEVSIM.toLocaleLowerCase("tr")}`),
      secim("Vardiya", D.g.VARDIYA, duz(M.secenek("VARDIYA")), x => { D.g.VARDIYA = x; kontrolSil("Vardiya değişti; kontrol listesi sıfırlandı."); }),
      alan("MESAI_DILIMI", duz(SURE)), secim("Hava", D.hava, Object.entries(HAVA), x => D.hava = x), secim("Günlük ortalama sıcaklık", D.g.SICAKLIK, Object.entries(SIC), x => D.g.SICAKLIK = x),
      h("h2", {}, "Çalışan ve ocak"), h("p", { className: "not" }, "Bilmediğini boş bırak; sonucu etkilemez. Kişi adı girilmez."),
      ["MESLEK", "YAS", "MESLEKI_EGITIM", "ISG_EGITIM", "FAZLA_MESAI", "IL", "MERMER"].map(v => alan(v, duz([...M.secenek(v)].sort((a, b) => a.localeCompare(b, "tr"))))),
      h("button", { className: "dugme", onclick: () => git("kontrol") }, "Kontrole geç")];
  },
  kontrol() {
    const is = D.g.IS;
    return [h("h2", {}, "DUR koşulları"), h("p", { className: "not" }, `${is}. Biri bile varsa işe başlanmaz.`),
      M.durlar(is).map(k => h("div", { className: "madde", role: "group", "aria-label": k }, k, h("div", { className: "ikili" },
        h("button", { className: "tamam", "aria-pressed": D.dur[k] === false, onclick: () => { D.dur[k] === false ? delete D.dur[k] : D.dur[k] = false; ciz(true); } }, "Sorun yok"),
        h("button", { className: "dur", "aria-pressed": D.dur[k] === true, onclick: () => { D.dur[k] === true ? delete D.dur[k] : D.dur[k] = true; ciz(true); } }, "Bu durum var")))),
      h("h2", {}, "İşe başlamadan önce"),
      M.isbasi(is).map(k => h("label", { className: "isaret" }, h("input", { type: "checkbox", checked: D.isbasi.has(k), onchange: e => { e.target.checked ? D.isbasi.add(k) : D.isbasi.delete(k); kararCiz(); } }), h("span", {}, k))),
      h("button", { className: "dugme", onclick: () => git("sonuc") }, "Sonuca geç")];
  },
  sonuc() {
    const S = sonuc(), g = S.g, it = V.isler[g.IS], T = M.tahmin(g), K = M.kosulPuani(g, D.hava), kart = V.kart.isler[g.IS], tl = M.talimat(g);
    const etki = r => r.deger == null ? "" : r.rr === 1 ? "karşılaştırma koşulu" : `${r.degisken === "VARDIYA" ? "ağır olma oranı" : "kaza sıklığı"} ${sayi(r.rr)} (${sayi(r.alt)}–${sayi(r.ust)})`;
    const dis = K.satir.filter(r => ["HAVA", "SICAKLIK"].includes(r.degisken) && r.uzman).map(r => r.deger);
    const ek = [g.MESLEKI_EGITIM === "Yok" && "Mesleki eğitimi olmayan çalışanı usta yanında çalıştır, yalnız bırakma", g.YAS === "18-24" && "Genç çalışana gözetim sağla"].filter(Boolean);
    const on = [...V.is_onlem[g.IS].map(([t, x]) => `${t}: ${x}`), ...ek.map(x => "İdari: " + x)];
    return [h("h2", {}, g.IS), h("div", { className: "kutu " + S.duzey }, h("strong", {}, `${SIMGE[S.duzey]} ${S.duzey}: ${S.karar}`), S.dur.length > 0 && liste(S.dur),
        (S.bakilmadi.length > 0 || S.eksik > 0) && h("p", {}, `Kalan: ${S.bakilmadi.length} DUR koşulu, ${S.eksik} işbaşı maddesi`)),
      h("div", { className: "gosterge" }, h("div", {}, h("span", { className: "not" }, "Değiştirilemeyen risk"), h("b", {}, `${SIMGE[S.temel]} ${S.temel}`), h("span", { className: "not" }, "İşin geçmişinden gelir")),
        h("div", {}, h("span", { className: "not" }, "Kapatılabilir açık"), h("b", {}, `${S.acik.eksik ? "⛔" : "✅"} ${acikYaz(S)}`), h("span", { className: "not" }, "Çalışma sınırı %0"))),
      h("p", { className: "not" }, (S.acik.eksik ? `${S.acik.toplam} maddenin ${S.acik.eksik} tanesi açık. Açık %0 olmadan işe başlanmaz. ` : "Bütün maddeler tamam; bu, riskin sıfır olduğu anlamına gelmez. ")
        + (dis.length ? `Bugünün havası da ek önlem istiyor: ${dis.join(", ")}. ` : "") + "Buzlanma, yıldırım veya duraysız kademe varsa açık %0 olsa da işi ertele. Bu oran kaza olasılığı değildir."),
      h("p", {}, `Bu işte ${binlik(it.kaza)} kaza kayıtlı: ${it.olum} ölümlü (${yuzde(it.olum_pay)}; bütün işler ${yuzde(V.taban.olum)}), ${it.agir} ağır (${yuzde(it.agir_pay)}; bütün işler ${yuzde(V.taban.agir)}).`),
      S.duzey === "Yeşil" && h("p", { className: "not" }, "Yeşil «güvenli» demek değildir; geçmişte ağır sonuç kanıtı zayıftır."),
      h("h2", {}, `Koşul puanı: ${K.puan} / ${K.enCok}`),
      h("table", {}, h("thead", {}, h("tr", {}, ["Koşul", "Bugün", "Puan"].map(x => h("th", { scope: "col" }, x)))), h("tbody", {}, K.satir.map(r => h("tr", {}, h("td", {}, KA[r.degisken]),
        h("td", {}, r.deger ?? BOS, h("div", { className: "not" }, etki(r)), r.gerekce ? h("div", { className: "not" }, r.gerekce) : null), h("td", {}, r.puan == null ? "–" : String(r.puan)))))),
      h("p", { className: "not" }, "1 = fark yok. Puan rengi değiştirmez; ek önlem gerektiren koşulları gösterir." + (K.bilinmeyen ? ` ${K.bilinmeyen} koşul girilmedi.` : "")),
      D.hava && V.hava_onlem[g.IS][D.hava].length > 0 && [h("h2", {}, "Hava için ek önlem"), liste(V.hava_onlem[g.IS][D.hava])],
      tl.length > 0 && [h("h2", {}, "Bugünkü koşullara özel"), tl.map(y => [h("p", {}, h("b", {}, y.kosul.map(([v, s]) => `${V.degiskenler[v]}: ${s.join(" veya ")}`).join(" + "))), liste([...y.yap.map(x => "✅ " + x), ...y.yapma.map(x => "🚫 " + x)])]).flat()],
      h("h2", {}, "Kalıcı önlemler"), on.length ? liste(on) : h("p", { className: "not" }, "Tezin önlem matrisinde bu işe özgü satır yok; kontrol maddelerini uygula."),
      h("h2", {}, "KKD"), liste([...V.kart.kkd_temel, ...kart.kkd]),
      h("h2", {}, "Kaza olursa hangi tür?"), Object.entries(T.olay).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([o, p]) => h("div", { className: "madde" }, `${o}: ${yuzde(p, 0)}`, h("div", { className: "cubuk" }, h("i", { style: `width:${100 * p}%` })), V.olay_onlem[o] ? h("div", { className: "not" }, V.olay_onlem[o]) : null)),
      h("h2", {}, "Kaydet"), h("label", { className: "alan" }, "Bu işte çalışan sayısı", h("input", { type: "number", min: 1, max: 500, inputMode: "numeric", value: D.calisan, onchange: e => { D.calisan = Math.min(500, Math.max(1, Math.round(+e.target.value) || 1)); e.target.value = D.calisan; } })),
      h("button", { className: "dugme", onclick: () => kaydet(S, T, K) }, "Değerlendirmeyi kaydet"),
      h("details", {}, h("summary", {}, "Geçmiş veri: ağır olma olasılığı"),
      h("p", {}, `Kaza olursa ağır olma olasılığı ${yuzde(T.agir)} (%95 aralık ${yuzde(T.aralik[0])}–${yuzde(T.aralik[1])}).`),
      h("p", { className: "not" }, "Bu tahmin zayıftır ve kaza olma olasılığı değildir; karar buna göre verilmez. Kontrol listesini işaretlemek bu yüzdeyi değiştirmez: SGK kayıtlarında bu maddeler yok, etkileri hesaplanamaz."))];
  },
  kayit() {
    const L = oku();
    return [h("h2", {}, "Kayıtlar"), h("p", { className: "not" }, "Kayıtlar yalnız bu telefonda durur. Telefon değişmeden veya uygulamayı silmeden önce dışa aktar. Kazasız vardiyaları da kaydet; kaza sıklığı ancak böyle hesaplanabilir."),
      L.length > 0 && h("button", { className: "dugme ikincil", onclick: aktar }, `${L.length} kaydı dışa aktar (CSV)`),
      L.length === 0 && h("p", {}, "Henüz kayıt yok. Bir değerlendirmeyi Sonuç ekranından kaydedebilirsin."),
      [...L].reverse().map(k => h("div", { className: "kayit" }, h("b", {}, `${tarihYaz(k.tarih)} · ${k.is_adi}`), h("div", {}, `${SIMGE[k.duzey]} ${k.karar}`),
        h("div", { className: "not" }, [k.vardiya, k.hava && HAVA[k.hava], `${k.calisan} kişi`, `koşul puanı ${k.kosul_puani}`].filter(Boolean).join(" · ")),
        secim("Vardiya sonucu", k.sonuc, duz(V.sonuc), x => yaz(oku().map(y => y.id === k.id ? { ...y, sonuc: x } : y))),
        h("button", { className: "sil", onclick: () => { if (confirm(`${tarihYaz(k.tarih)} ${k.is_adi} kaydı silinsin mi? Geri alınamaz.`)) { yaz(oku().filter(y => y.id !== k.id)); ciz(); } } }, "Kaydı sil"))),
      h("h2", {}, "Uygulama hakkında"), liste(["SGK kayıtları, 2014–2025, 6.085 kaza. Araştırma prototipidir; İSG uzmanının değerlendirmesinin yerine geçmez.", "Renk, işin geçmiş ölüm kanıtından ve DUR koşullarından gelir.",
        "Kaza olma olasılığını vermez; bütün kayıtlar gerçekleşmiş kazalardır.", "Sahada henüz sınanmamıştır.", "İnternete hiçbir bilgi göndermez."])];
  }
};

function oku() { try { return JSON.parse(localStorage.getItem(DEPO)) || []; } catch { return []; } }
function yaz(L) { try { localStorage.setItem(DEPO, JSON.stringify(L)); return true; } catch { bildir("Kaydedilemedi: telefonun depolama alanı kapalı veya dolu."); return false; } }
function kaydet(S, T, K) {
  const g = S.g, L = oku(), k = { id: Date.now(), zaman: new Date().toISOString(), tarih: D.tarih, is_adi: g.IS, vardiya: g.VARDIYA, calisan: D.calisan, duzey: S.duzey, karar: S.karar,
    p_agir: +T.agir.toFixed(4), gun: g.GUN, hava: D.hava, sicaklik: g.SICAKLIK, kosul_puani: K.puan, acik_oran: +(S.acik.eksik / S.acik.toplam).toFixed(4), sonuc: null };
  if (yaz([...L, k])) { navigator.storage?.persist?.(); kontrolSil(); git("kayit"); bildir("Kaydedildi. Sonraki iş için kontrol listesi sıfırlandı."); }
}
function csv(L) {
  const s = ["id", "zaman", "tarih", "is_adi", "vardiya", "calisan", "duzey", "karar", "p_agir", "gun", "hava", "sicaklik", "kosul_puani", "acik_oran", "sonuc"];
  return "\ufeff" + [s, ...L.map(k => s.map(a => ["p_agir", "acik_oran"].includes(a) ? String(k[a] ?? "").replace(".", ",") : k[a] ?? ""))].map(r => r.map(x => `"${String(x).replaceAll('"', '""')}"`).join(";")).join("\r\n");
}
async function aktar() {
  const f = new File([csv(oku())], `kds_kayitlar_${bugun()}.csv`, { type: "text/csv" });
  if (navigator.maxTouchPoints && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === "AbortError") return; } }
  const u = URL.createObjectURL(f); h("a", { href: u, download: f.name }).click(); setTimeout(() => URL.revokeObjectURL(u), 10000);
}

function kararCiz() { const S = sonuc(), k = $("#karar"); k.hidden = D.sekme !== "kontrol"; k.className = S.duzey; const n = S.acik.eksik;
  if (D.son?.is !== S.g.IS) D.once = null; else if (D.son.n !== n) D.once = D.son.n;      // son işaretlemeden önceki açık
  D.son = { is: S.g.IS, n };
  k.replaceChildren(`${SIMGE[S.duzey]} ${S.karar}`, h("span", { className: "canli" }, `Açık ${acikYaz(S)} · ${S.acik.toplam - n}/${S.acik.toplam} madde tamam` + (D.once == null ? "" : ` · önce ${yuzde(D.once / S.acik.toplam, 0)}`))); }
function ciz(odakKoru) {
  const a = document.activeElement, i = odakKoru ? [...document.querySelectorAll("#icerik button")].indexOf(a) : -1;
  $("#icerik").replaceChildren(...EKRAN[D.sekme]().flat(3).filter(x => x)); kararCiz();
  document.querySelectorAll("nav button").forEach(b => b.dataset.s === D.sekme ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  if (i >= 0) document.querySelectorAll("#icerik button")[i]?.focus({ preventScroll: true });
}
function git(s) { D.sekme = s; $("#bildirim").hidden ||= !$("#bildirim button"); ciz(); scrollTo(0, 0); }
document.querySelectorAll("nav button").forEach(b => b.addEventListener("click", () => git(b.dataset.s)));
$("#karar").addEventListener("click", () => git("sonuc"));
// dünden açık kalan uygulama eski işaretlerle işe başlatmasın
document.addEventListener("visibilitychange", () => { if (!document.hidden && D.acilis !== bugun()) { D.acilis = D.tarih = bugun(); D.hava = null; D.g.SICAKLIK = null; kontrolSil(); ciz(); bildir("Yeni gün: tarih güncellendi, hava ve kontrol listesi sıfırlandı."); } });
const bag = () => $("#baglanti").textContent = navigator.onLine ? "" : "Çevrimdışı"; addEventListener("online", bag); addEventListener("offline", bag); bag();
ciz();

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  const eski = !!navigator.serviceWorker.controller; let yenilendi = false;
  navigator.serviceWorker.register("sw.js").then(r => {
    const sor = w => bildir("Yeni sürüm hazır.", "Yenile", () => w.postMessage("gec"));
    if (r.waiting && eski) sor(r.waiting);
    r.addEventListener("updatefound", () => { const w = r.installing; w.addEventListener("statechange", () => { if (w.state === "installed" && navigator.serviceWorker.controller) sor(w); }); });
  }).catch(() => bildir("İnternetsiz kullanım hazırlanamadı."));
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (eski && !yenilendi) { yenilendi = true; location.reload(); } });
}
