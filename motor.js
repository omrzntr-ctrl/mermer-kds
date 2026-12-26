// motor.py'nin telefondaki karşılığı. Aynı sonucu verdiği test_kds.py içinde sınanır.
(function (kok) {
  "use strict";
  const sig = x => 1 / (1 + Math.exp(-x));
  const carp = (b, x) => b.reduce((t, v, i) => t + v * x[i], 0);
  function ceyrek(a, q) { const s = [...a].sort((x, y) => x - y), k = (s.length - 1) * q, i = Math.floor(k); return s[i] + (k - i) * ((s[i + 1] ?? s[i]) - s[i]); }

  function Motor(V) {
    const secenek = v => V.sutun.filter(c => c[0] === v).map(c => c[1]);
    function x(g) {
      for (const [v, s] of Object.entries(g)) if (s != null && !secenek(v).includes(s)) throw new Error(`${v}: bilinmeyen değer ${s}`);
      return V.sutun.map(([v, s], i) => g[v] == null ? V.ort[i] : +(g[v] === s));
    }
    function tarihten(t) {               // t: "YYYY-AA-GG"
      const [y, a, g] = t.split("-").map(Number), d = new Date(y, a - 1, g);
      return { AY: V.aylar[a - 1], GUN: V.gunler[(d.getDay() + 6) % 7], MEVSIM: ["Kış", "İlkbahar", "Yaz", "Sonbahar"][Math.floor(a % 12 / 3)] };
    }
    function tahmin(g) {
      const X = x(g), z = V.olay.b.map((b, i) => V.olay.b0[i] + carp(b, X)), m = Math.max(...z), e = z.map(k => Math.exp(k - m)), T = e.reduce((a, b) => a + b);
      const p = V.onyuk.map(r => sig(r[0] + carp(r.slice(1), X)));
      return { agir: sig(V.agir.b0 + carp(V.agir.b, X)), aralik: [ceyrek(p, .025), ceyrek(p, .975)], olay: Object.fromEntries(V.olaylar.map((o, i) => [o, e[i] / T])) };
    }
    const durlar = i => [...V.kart.isler[i].dur, ...V.kart.dur_genel];
    const isbasi = i => [...V.kart.isbasi_genel, ...V.kart.isler[i].isbasi];
    const talimat = g => V.kart.isler[g.IS].kosul.filter(y => y.kosul.every(([v, s]) => s.includes(g[v])));
    function kosulPuani(g, hava) {
      const satir = Object.entries({ VARDIYA: g.VARDIYA, GUN: g.GUN, HAVA: hava, SICAKLIK: g.SICAKLIK }).map(([v, d]) =>
        d == null ? { degisken: v, deger: null } : V.kosul.find(r => r.degisken === v && r.deger === d));
      return { puan: satir.reduce((t, r) => t + (r.puan || 0), 0), enCok: 2 * satir.length, bilinmeyen: satir.filter(r => r.deger == null).length, satir };
    }
    function duzey(is, dur, eksik = 0) {  // dur: {koşul: true (var) | false (yok) | yok (bakılmadı)}
      const L = durlar(is), v = L.filter(k => dur[k] === true), b = L.filter(k => dur[k] == null), d = v.length ? "Kırmızı" : V.isler[is].duzey;
      const karar = v.length ? "DUR, işe başlama" : b.length || eksik ? "Kontrol tamamlanmadan işe başlama"
        : { "Kırmızı": "Yetkili onayı ve gözetimle başla", "Sarı": "Ek denetimle başla", "Yeşil": "Standart kontrolle başla" }[d];
      return { duzey: d, karar, dur: v, bakilmadi: b, temel: V.isler[is].duzey, acik: { eksik: v.length + b.length + eksik, toplam: L.length + isbasi(is).length } };
    }
    return { secenek, tarihten, tahmin, durlar, isbasi, talimat, kosulPuani, duzey };
  }
  kok.KDSMotor = Motor; if (typeof module !== "undefined") module.exports = Motor;
})(globalThis);
