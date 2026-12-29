// Google Analytics 4 se načte až po souhlasu. Bez souhlasu se Googlu nic neposílá.
{
  const ID = "G-KHMX0FGGK6", KLIC = "souhlas-mereni", ted = Date.now(), PUL_ROKU = 182 * 864e5;
  const cti = () => { try { const s = JSON.parse(localStorage.getItem(KLIC) || "null"); return s && ted - s.kdy < PUL_ROKU ? s.ano : null; } catch { return null; } };
  const zapis = ano => { try { localStorage.setItem(KLIC, JSON.stringify({ ano, kdy: Date.now() })); } catch {} };
  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  let bezi = false;
  const spust = () => {
    if (bezi) return; bezi = true;
    gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "granted" });
    gtag("js", new Date());
    // z adresy posíláme jen značky kampaní, ne třeba ?z= s webem školky
    const cista = new URL(location.origin + location.pathname);
    new URLSearchParams(location.search).forEach((v, k) => { if (/^(utm_\w+|gclid)$/.test(k)) cista.searchParams.set(k, v); });
    let odkud = document.referrer; try { const r = new URL(odkud); odkud = r.origin + r.pathname; } catch {}
    gtag("config", ID, { page_location: cista.href, page_referrer: odkud, cookie_expires: 395 * 86400, allow_google_signals: false, allow_ad_personalization_signals: false });
    const s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + ID; document.head.append(s);
    if (/\/dekujeme(\.html)?$/.test(location.pathname)) {   // jedna odeslaná objednávka = jedna událost, obnovení stránky se nepočítá
      let c = null; try { c = JSON.parse(sessionStorage.getItem("objednano") || "null"); sessionStorage.removeItem("objednano"); } catch {}
      if (c) gtag("event", "generate_lead", { currency: "CZK", value: c.cena, dokumenty: c.dokumenty });
    }
  };
  // ostatní skripty hlásí události sem; bez souhlasu se zahodí
  window.zmer = (nazev, udaje) => { if (bezi) gtag("event", nazev, udaje || {}); };
  const smazCookies = () => document.cookie.split("; ").map(c => c.split("=")[0]).filter(n => /^_ga/.test(n)).forEach(n =>
    ["", ";domain=" + location.hostname, ";domain=." + location.hostname].forEach(d => { document.cookie = n + "=;path=/;max-age=0" + d; }));
  const lista = () => {
    if (document.getElementById("souhlas")) return;
    const d = document.createElement("section"); d.id = "souhlas"; d.className = "souhlas-lista"; d.setAttribute("aria-label", "Souhlas s měřením návštěvnosti");
    d.innerHTML = '<p>Můžeme měřit návštěvnost pomocí Google Analytics? Pomůže nám to web zlepšovat. <a href="ochrana-udaju.html#cookies">Podrobnosti</a></p><div><button type="button" class="btn druhe" data-ano="">Odmítnout</button><button type="button" class="btn druhe" data-ano="1">Povolit</button></div>';
    d.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      const ano = !!b.dataset.ano, predtim = bezi; zapis(ano); d.remove();
      if (ano) spust(); else { smazCookies(); if (predtim) location.reload(); }
    });
    document.body.append(d);
  };
  document.addEventListener("click", e => { if (e.target.closest("[data-souhlas]")) { e.preventDefault(); lista(); } });
  const s = cti();
  if (s) spust(); else if (s === null) lista();
}
