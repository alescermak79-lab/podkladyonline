{
  const $ = i => document.getElementById(i), f = $("f"), ZKOUSKA = !NASTAVENI.kam, KLIC = "svp-rozepsano";
  let pomalu = 0;
  const POLE = ["web", "ico", "email", "reditelka", "zmeny", "ucinnost"];

  // rozepsaný formulář zůstane v prohlížeči, dokud se neodešle
  const uloz = () => { try { sessionStorage.setItem(KLIC, JSON.stringify({ ...Object.fromEntries(POLE.map(p => [p, $(p).value])), produkty: [...document.querySelectorAll("#vyber input:checked")].map(i => i.value) })); } catch {} };
  try { const d = JSON.parse(sessionStorage.getItem(KLIC) || "{}"); POLE.forEach(p => { if (d[p]) $(p).value = d[p]; }); } catch {}
  f.addEventListener("input", uloz);

  // ceník: úvodní přehled i výběr ve formuláři se kreslí z NASTAVENI.produkty
  const PRODUKTY = NASTAVENI.produkty || [], kc = n => n.toLocaleString("cs-CZ").replace(/\s/g, "\u00a0") + "\u00a0Kč";
  const el = (t, o = {}, ...d) => { const e = Object.assign(document.createElement(t), o); e.append(...d); return e; };
  const vybrane = () => [...$("vyber").querySelectorAll("input:checked")].map(i => i.value);
  const cenaCelkem = () => {
    const v = vybrane(), vse = NASTAVENI.komplet && PRODUKTY.every(p => p.stav === "objednat" && v.includes(p.id));
    return vse ? NASTAVENI.komplet : PRODUKTY.filter(p => v.includes(p.id)).reduce((a, p) => a + p.cena, 0);
  };
  const radChybi = () => {   // školní řád je objednaný, ale na webu jsme ho nenašli a není přiložený
    const ch = !!(nalez && "rad" in nalez && !nalez.rad && vybrane().includes("rad") && !$("soubor2").files[0]);
    $("bezradu").hidden = !ch;
    if (ch) $("soubor2").closest("details").open = true;
  };
  const prepocti = () => {
    const s = cenaCelkem();
    $("ucinnost-pole").hidden = !vybrane().includes("svp");
    const vsechny = PRODUKTY.reduce((a, p) => a + p.cena, 0), kolik = vybrane().length;
    if (NASTAVENI.komplet && PRODUKTY.every(p => p.stav === "objednat")) {
      $("komplet").hidden = false;
      $("komplet").textContent = kolik === PRODUKTY.length ? "Všechny dohromady " + kc(NASTAVENI.komplet) + ", ušetříte " + kc(vsechny - NASTAVENI.komplet) + "." : "Všechny tři dohromady stojí " + kc(NASTAVENI.komplet) + " místo " + kc(vsechny) + ".";
    }
    $("celkem").textContent = s ? kc(s) + " včetně DPH." : "Vyberte aspoň jeden dokument.";
  };
  if (PRODUKTY.length) {
    $("cenik").textContent = ""; $("vyber").textContent = "";
    let drive = []; try { drive = JSON.parse(sessionStorage.getItem(KLIC) || "{}").produkty || []; } catch {}
    const jde = PRODUKTY.filter(p => p.stav === "objednat");
    PRODUKTY.forEach(p => {
      const lze = p.stav === "objednat";
      $("cenik").append(el("li", {}, el("div", {}, el("b", { textContent: p.nazev }),
        el("small", {}, el("a", { href: p.odkaz, target: "_blank", rel: "noopener", textContent: p.predpis }), p.pozn ? ", " + p.pozn : "")),
        el("span", { className: lze ? "ano" : "ne", textContent: lze ? kc(p.cena) : "Chystáme" })));
      const i = el("input", { type: "checkbox", value: p.id, disabled: !lze, checked: lze && (drive.length ? drive.includes(p.id) : jde.length === 1 || p.id === "svp") });
      $("vyber").append(el("label", { className: "souhlas" + (lze ? "" : " brzy") }, i, el("span", {}, el("b", { textContent: p.nazev }), lze ? " " + kc(p.cena) : " (chystáme)")));
    });
    if (NASTAVENI.komplet) {
      const vse = PRODUKTY.every(p => p.stav === "objednat");
      $("cenik").append(el("li", {}, el("div", {}, el("b", { textContent: "Všechny dokumenty dohromady" }),
        el("small", { textContent: vse ? "výhodněji než jednotlivě" : "výhodněji než jednotlivě, až bude hotový školní řád" })),
        el("span", { className: vse ? "ano" : "ne", textContent: kc(NASTAVENI.komplet) })));
    }
    $("vyber").addEventListener("change", () => { prepocti(); over("produkty"); if ($("soubor-chyba")) over("soubor"); radChybi(); });
    $("soubor2").addEventListener("change", radChybi);
    prepocti();
  }

  $("ucinnost").min = new Date().toISOString().slice(0, 10);

  let nalez = null;
  const rucne = new Set(), PREDVYPLNENE = ["ico", "reditelka", "email"];
  PREDVYPLNENE.forEach(p => $(p).addEventListener("input", () => { rucne.add(p); }));
  const predvypln = (p, v) => { if (v && !rucne.has(p)) { $(p).value = v; over(p); } };
  const vycisti = () => PREDVYPLNENE.forEach(p => {
    if (p === "reditelka" && rucne.has(p)) return;
    rucne.delete(p); $(p).value = ""; $(p).removeAttribute("aria-invalid"); $(p + "-chyba")?.remove();
  });
  const nabidniEmaily = seznam => {
    $("volby").textContent = ""; $("volby").hidden = seznam.length < 2; $("emaily").textContent = "";
    seznam.forEach(e => {
      const o = document.createElement("option"); o.value = e; $("emaily").append(o);
      const b = document.createElement("button"); b.type = "button"; b.textContent = e;
      b.addEventListener("click", () => { $("email").value = e; over("email"); oznac(); uloz(); });
      $("volby").append(b);
    });
    oznac();
  };
  const oznac = () => [...$("volby").children].forEach(b => b.setAttribute("aria-pressed", b.textContent === $("email").value.trim().toLowerCase()));
  $("email").addEventListener("input", oznac);

  const icoOk = v => {
    if (!/^\d{8}$/.test(v)) return false;
    const s = [...v.slice(0, 7)].reduce((a, c, i) => a + c * (8 - i), 0);
    return (11 - s % 11) % 10 === +v[7];
  };
  const kontrola = {
    web: v => /^(https?:\/\/)?([\p{L}\d-]+\.)+[a-z]{2,}([\/?#]\S*)?$/iu.test(v.trim()) ? "" : "Zkontrolujte adresu webu, třeba www.vaseskolka.cz.",
    ico: v => icoOk(v.replace(/\s/g, "")) ? "" : "Zkontrolujte IČO. Má 8 číslic a tohle nesedí.",
    reditelka: v => v.trim() ? "" : "Vyplňte jméno.",
    email: v => {
      v = v.trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v)) return "Vyplňte celou e-mailovou adresu, třeba skolka@obec.cz.";
      if (nalez?.emaily?.length && !nalez.emaily.includes(v)) return "Tahle adresa není na webu školky. Vyberte jednu z nalezených.";
      return "";
    },
    soubor: () => {
      const s = $("soubor").files[0];
      if (!s) return nalez && !nalez.svp && vybrane().includes("svp") ? "Na webu jsme ŠVP nenašli. Přiložte ho prosím." : "";
      if (!/\.(pdf|docx)$/i.test(s.name)) return "Soubor musí být Word (.docx) nebo PDF. Starší .doc uložte ve Wordu jako .docx.";
      if (s.size + ($("soubor2").files[0]?.size || 0) > 9 * 1048576) return "Soubory mají dohromady víc než 9 MB. Uložte je bez obrázků nebo zmenšete PDF.";
      return "";
    },
    soubor2: () => {
      const s = $("soubor2").files[0];
      if (!s) return "";
      if (!/\.(pdf|docx)$/i.test(s.name)) return "Soubor musí být Word (.docx) nebo PDF. Starší .doc uložte ve Wordu jako .docx.";
      if (s.size + ($("soubor").files[0]?.size || 0) > 9 * 1048576) return "Soubory mají dohromady víc než 9 MB. Uložte je bez obrázků nebo zmenšete PDF.";
      return "";
    },
    produkty: () => vybrane().length ? "" : "Vyberte aspoň jeden dokument.",
    ucinnost: v => !v || !vybrane().includes("svp") || (v >= new Date().toISOString().slice(0, 10) && v <= "2027-09-01") ? "" : "Vyberte datum od dneška do 1. září 2027.",
    podminky: () => $("podminky").checked ? "" : "Bez souhlasu s podmínkami nejde objednat."
  };
  const over = i => {
    const e = $(i), t = kontrola[i](e.value), id = i + "-chyba";
    let p = $(id);
    e.setAttribute("aria-invalid", !!t);
    if (!t) { p?.remove(); e.removeAttribute("aria-describedby"); return true; }
    if (!p) { p = document.createElement("p"); p.id = id; p.className = "chyba"; (e.closest("label") || e).after(p); }
    p.textContent = t; e.setAttribute("aria-describedby", id);
    return false;
  };
  Object.keys(kontrola).forEach(i => $(i).addEventListener("change", () => setTimeout(over, 350, i)));   // až po dokončení kliknutí, aby se stránka neposunula

  // načtení údajů z webu školky; když se nepovede, formulář jde vyplnit ručně
  let nactenyWeb = "", bezi = null;
  const UKAZKA = { ok: true, je_skolka: true, reditelka: "", emaily: ["reditelka@skolka-ukazka.cz", "info@skolka-ukazka.cz"], skola: { ico: "", nazev: "Mateřská škola Pod Kaštanem (ukázka)", sidlo: "Zahradní 1, Vzorová" }, svp: { nazev: "ŠVP Celý rok pod kaštanem", url: "" } };
  let posledni = "";
  // z názvu a adresy dokumentu poznáme, že je starší; jen upozorníme, může pořád platit
  const starsi = d => {
    const roky = ((d?.nazev || "") + " " + (d?.url || "")).match(/(?<!\d)20[0-3]\d(?!\d)/g) || [];
    const r = Math.max(0, ...roky.map(Number));
    return r && r < new Date().getFullYear() - 2 ? r : 0;
  };
  const hlas = t => { $("nacteni").textContent = t; };
  const radek = (co, hodnota, chybi, url) => {
    const dt = document.createElement("dt"), dd = document.createElement("dd");
    dt.textContent = co;
    if (!hodnota) { dd.textContent = chybi; dd.className = "chybi"; }
    else if (/^https?:\/\//.test(url || "")) { const a = document.createElement("a"); a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer"; a.textContent = hodnota; dd.append(a); }
    else dd.textContent = hodnota;
    $("udaje").append(dt, dd);
  };
  const nacti = async () => {
    const w = $("web").value.trim();
    if (!over("web") || w === nactenyWeb) return;
    bezi?.abort(); const muj = bezi = new AbortController(), stop = setTimeout(() => muj.abort(), 120000), dlouho = setTimeout(() => { if (muj === bezi) hlas("Ještě pracujeme, web školky odpovídá pomalu. Zatím můžete vybrat dokumenty níže."); }, 25000);
    $("stary").hidden = true;
    if (w !== posledni) vycisti();
    posledni = nactenyWeb = w; nalez = null; nabidniEmaily([]); $("nalez").hidden = true; $("nacist").disabled = true; $("nacist").textContent = "Načítám…";
    hlas("Procházíme web školky a hledáme ŠVP. Může to trvat i minutu, pak údaje jen potvrdíte.");
    let d = null;
    try {
      if (NASTAVENI.nacitani) d = await (await fetch(NASTAVENI.nacitani + "?web=" + encodeURIComponent(w), { signal: muj.signal })).json();
      else { await new Promise(r => setTimeout(r, 1200)); d = UKAZKA; }
    } catch {}
    clearTimeout(stop); clearTimeout(dlouho);
    if (muj !== bezi) return;
    $("nacist").disabled = false; $("nacist").textContent = "Načíst znovu"; bezi = null;
    if (!d?.ok || !d.je_skolka) {
      nactenyWeb = "";
      hlas(d?.ok ? "Tohle nevypadá jako web mateřské školy. Zkontrolujte adresu." : "Web se teď nepodařilo načíst. Vyplňte IČO, jméno a e-mail, o ostatní se postaráme.");
      return;
    }
    nalez = d; $("udaje").textContent = "";
    radek("Školka", d.skola?.nazev, "nenašli jsme, doplníme podle IČO");
    radek("Sídlo", d.skola?.sidlo, "nenašli jsme, doplníme podle IČO");
    radek("Ředitelka", d.reditelka, "nenašli jsme");
    radek("E-mail", d.emaily?.[0], "na webu jsme ho nenašli, před odesláním dokumentů ho ověříme");
    radek("Stávající ŠVP", d.svp?.nazev, "na webu jsme ho nenašli, přiložte ho prosím níže", d.svp?.url);
    if ("rad" in d) radek("Školní řád", d.rad?.nazev, "na webu jsme ho nenašli", d.rad?.url);
    if ("info106" in d) radek("Povinně zveřejňované informace", d.info106?.nazev, "stránku jsme na webu nenašli, připravíme vám ji", d.info106?.url);
    predvypln("ico", d.skola?.ico); predvypln("reditelka", d.reditelka); predvypln("email", d.emaily?.[0]);
    nabidniEmaily(d.emaily || []);
    if (!d.svp) $("soubor").closest("details").open = true;
    $("bezsvp").hidden = !!d.svp; radChybi();
    const st = [["ŠVP", d.svp], ["školní řád", d.rad]].map(([n, x]) => [n, starsi(x)]).filter(x => x[1]);
    $("stary").hidden = !st.length;
    $("stary").textContent = st.length ? "Podle názvu nebo adresy vypadá na starší dokument: " + st.map(([n, r]) => n + " (rok " + r + ")").join(", ") + ". Jestli pořád platí, je to v pořádku. Když máte novější, přiložte ho prosím níže." : "";
    if (st.length) $("soubor").closest("details").open = true;
    $("nalez").hidden = false; uloz(); window.zmer?.("nacteni_webu", { svp: d.svp ? "ano" : "ne", rad: d.rad ? "ano" : "ne" });
    hlas(NASTAVENI.nacitani ? "Hotovo. Zkontrolujte prosím údaje." : "Ukázka: takhle budou vypadat načtené údaje.");
  };
  $("nacist").addEventListener("click", () => { nactenyWeb = ""; nacti(); });
  // pole nahoře na stránce: přenese adresu do formuláře a rovnou načte údaje
  $("rychle").addEventListener("submit", e => {
    e.preventDefault();
    const v = $("web0").value.trim();
    if (v) $("web").value = v;
    $("objednat").scrollIntoView();
    if (v) { nactenyWeb = ""; nacti(); uloz(); } else $("web").focus();
  });
  $("web").addEventListener("change", nacti);
  $("web").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); nacti(); } });

  const skryte = (n, v) => { const i = document.createElement("input"); i.type = "hidden"; i.name = n; i.value = v; i.dataset.dopl = 1; f.append(i); };
  f.addEventListener("submit", e => {
    e.preventDefault();
    const spatne = Object.keys(kontrola).filter(i => !over(i)).sort((a, b) => $(a).compareDocumentPosition($(b)) & 4 ? -1 : 1);
    if (spatne.includes("soubor") || spatne.includes("soubor2")) $("soubor").closest("details").open = true;
    if (spatne.length) { $(spatne[0]).focus(); return; }
    if ($("med").value) return;
    const d = Object.fromEntries(POLE.map(p => [p, $(p).value.trim()]));
    d.ico = d.ico.replace(/\s/g, ""); if (!/^https?:/i.test(d.web)) d.web = "https://" + d.web; d.podminky = "2026-12-28"; d.produkty = vybrane(); d.cena = cenaCelkem(); if (!d.ucinnost || !d.produkty.includes("svp")) delete d.ucinnost; if (nalez?.svp?.url && $("web").value.trim() === nactenyWeb) d.svp_url = nalez.svp.url; d.odeslano = new Date().toISOString();
    const b = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(d))));
    if (ZKOUSKA) {
      $("stav").hidden = false;
      $("stav").textContent = "Formulář je vyplněný správně. Tohle je zkušební verze, takže se nic neodeslalo.";
      $("stav").scrollIntoView({ block: "center" });
      window.__data = b; return;
    }
    f.querySelectorAll("[data-dopl]").forEach(x => x.remove());
    f.action = NASTAVENI.kam;
    skryte("_subject", "Podklady ŠVP: " + d.web.replace(/^https?:\/\//i, "")); skryte("_template", "box"); skryte("_captcha", "false");
    skryte("_next", new URL("dekujeme.html", location.href).href);
    skryte("skolka", d.web + ", IČO " + d.ico + ", " + d.reditelka);
    skryte("data", "SVPDATA:" + b + ":KONEC");
    $("odeslat").disabled = true; $("odeslat").textContent = "Odesíláme…";
    try { sessionStorage.removeItem(KLIC); sessionStorage.setItem("objednano", JSON.stringify({ cena: d.cena, dokumenty: d.produkty.join("+") })); } catch {}
    pomalu = setTimeout(() => { $("stav").hidden = false; $("stav").textContent = "Objednávka se odesílá, může to trvat i pár minut. Nechte prosím stránku otevřenou, nemusíte nic posílat znovu."; $("stav").scrollIntoView({ block: "center" }); }, 6000);
    f.submit();
  });
  addEventListener("pageshow", () => { clearTimeout(pomalu); $("odeslat").disabled = false; $("odeslat").textContent = "Objednat"; });
}
