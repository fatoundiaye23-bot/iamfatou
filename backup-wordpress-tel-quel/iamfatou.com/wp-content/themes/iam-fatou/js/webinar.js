/*
 * Pages webinar : compte à rebours, formulaire, bouton fixe mobile, suivi (avec
 * consentement), page de remerciement. Aucune dépendance. La configuration
 * (dates, liens, outil d'inscription) est dans webinar-config.js.
 */
(function () {
  "use strict";
  var cfg = window.WEBINAR_CONFIG || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Valeurs de la configuration injectées dans le HTML ---------- */
  function applyConfig() {
    $$("[data-wb]").forEach(function (el) {
      var v = cfg[el.getAttribute("data-wb")];
      if (v) { el.textContent = v; el.classList.remove("wb_missing"); }
    });
    $$("[data-wb-href]").forEach(function (el) {
      var v = cfg[el.getAttribute("data-wb-href")];
      if (v) el.setAttribute("href", v);
    });
    $$("[data-wb-mail]").forEach(function (el) {
      if (cfg.contactEmail) { el.setAttribute("href", "mailto:" + cfg.contactEmail); }
    });
  }

  /* ---------- Phase du live : avant ou après ---------- */
  var startMs = Date.parse(cfg.start);
  var endMs = Date.parse(cfg.end);
  function setState() {
    document.body.setAttribute("data-state", Date.now() >= endMs ? "ended" : "live");
  }

  /* ---------- Suivi, seulement après consentement ---------- */
  var trackReady = false;
  var queue = [];
  var an = cfg.analytics || {};
  function loadScript(src, attrs) {
    var s = document.createElement("script");
    s.async = true; s.src = src;
    Object.keys(attrs || {}).forEach(function (k) { s.setAttribute(k, attrs[k]); });
    document.head.appendChild(s);
  }
  function startTrackers() {
    if (an.provider === "ga4" && an.id) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag("js", new Date());
      window.gtag("config", an.id, { send_page_view: false });
      loadScript("https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(an.id));
    } else if (an.provider === "plausible" && an.id) {
      window.plausible = window.plausible || function () { (window.plausible.q = window.plausible.q || []).push(arguments); };
      loadScript("https://plausible.io/js/script.js", { "data-domain": an.id });
    }
    if (an.linkedinPartnerId) {
      window._linkedin_partner_id = an.linkedinPartnerId;
      window._linkedin_data_partner_ids = (window._linkedin_data_partner_ids || []).concat([an.linkedinPartnerId]);
      loadScript("https://snap.licdn.com/li.lms-analytics/insight.min.js");
    }
    trackReady = true;
    queue.splice(0).forEach(function (e) { send(e[0], e[1]); });
  }
  function send(name, params) {
    if (an.provider === "ga4" && window.gtag) window.gtag("event", name, params || {});
    if (an.provider === "plausible" && window.plausible && name !== "page_view") window.plausible(name, { props: params || {} });
  }
  function track(name, params) {
    if (!an.provider && !an.linkedinPartnerId) return;
    if (trackReady) send(name, params); else queue.push([name, params]);
  }
  function initConsent() {
    if (!an.provider && !an.linkedinPartnerId) return;
    var saved = null;
    try { saved = localStorage.getItem("wb_consent"); } catch (e) {}
    if (saved === "yes") { startTrackers(); return; }
    if (saved === "no") return;
    var bar = document.createElement("div");
    bar.className = "wb_consent_bar";
    bar.setAttribute("role", "dialog");
    bar.setAttribute("aria-label", "Cookies de mesure d'audience");
    bar.innerHTML = "<span>Nous mesurons l'audience de cette page pour améliorer le webinar. Vous acceptez ?</span><div><button type=\"button\" class=\"is_yes\">Accepter</button><button type=\"button\">Refuser</button></div>";
    document.body.appendChild(bar);
    $$("button", bar).forEach(function (b) {
      b.addEventListener("click", function () {
        var yes = b.classList.contains("is_yes");
        try { localStorage.setItem("wb_consent", yes ? "yes" : "no"); } catch (e) {}
        bar.remove();
        if (yes) startTrackers();
      });
    });
  }

  /* ---------- Compte à rebours ---------- */
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function tick() {
    setState();
    var now = Date.now();
    var diff = Math.max(0, Math.floor((startMs - now) / 1000));
    var parts = { days: Math.floor(diff / 86400), hours: Math.floor((diff % 86400) / 3600), minutes: Math.floor((diff % 3600) / 60), seconds: diff % 60 };
    $$("[data-cd]").forEach(function (el) {
      var k = el.getAttribute("data-cd");
      el.textContent = k === "days" ? String(parts[k]) : pad(parts[k]);
    });
    $$("[data-cd-label]").forEach(function (el) {
      el.textContent = now >= startMs && now < endMs ? "Le live est en cours" : "Début du live dans";
    });
  }

  /* ---------- Formulaires ---------- */
  var UTM = ["utm_source", "utm_medium", "utm_campaign", "utm_content"];
  function utmFromUrl() {
    var out = {}, p = new URLSearchParams(location.search);
    UTM.forEach(function (k) {
      var v = p.get(k);
      if (v) { out[k] = v.slice(0, 100); try { sessionStorage.setItem("wb_" + k, out[k]); } catch (e) {} }
      else { try { v = sessionStorage.getItem("wb_" + k); } catch (e) {} if (v) out[k] = v; }
    });
    return out;
  }
  function showError(form, msg, field) {
    var box = $(".wb_error", form);
    box.textContent = msg; box.hidden = false;
    $$("input", form).forEach(function (i) { i.classList.remove("is_invalid"); });
    if (field) { field.classList.add("is_invalid"); field.focus(); }
  }
  function initForm(form) {
    var started = false;
    var utm = utmFromUrl();
    $$("input[type=hidden][name^=utm_]", form).forEach(function (i) { i.value = utm[i.name] || ""; });
    form.addEventListener("focusin", function () { if (!started) { started = true; track("form_start"); } });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var prenom = form.elements.prenom, email = form.elements.email, consent = form.elements.consent;
      if (!prenom.value.trim()) return showError(form, "Merci d'indiquer votre prénom.", prenom);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) return showError(form, "Cette adresse email semble incorrecte. Vérifiez-la.", email);
      if (!consent.checked) return showError(form, "Cochez la case pour recevoir votre lien d'accès et les rappels.", consent);
      var ended = document.body.getAttribute("data-state") === "ended";
      var btn = $("button[type=submit]", form);
      var done = function () {
        try {
          sessionStorage.setItem("wb_prenom", prenom.value.trim());
          sessionStorage.setItem("wb_email", email.value.trim());
          sessionStorage.setItem("wb_mode", ended ? "ended" : "live");
        } catch (err) {}
        track("form_submit");
        setTimeout(function () { location.href = cfg.thanksUrl || "merci/"; }, 200);
      };
      if (form.elements.website.value) return done(); // champ piège rempli : on ne transmet rien
      if (!cfg.formEndpoint) return showError(form, "Le formulaire n'est pas encore relié à l'outil d'inscription.");
      var payload = {
        prenom: prenom.value.trim(), email: email.value.trim(), consentement: "oui",
        tag: ended ? cfg.formTagEnded : cfg.formTag,
        page: location.origin + location.pathname,
        _subject: ended ? "Webinar : à prévenir pour la prochaine session" : "Inscription webinar : 7 secrets d'entrepreneurs"
      };
      UTM.forEach(function (k) { if (utm[k]) payload[k] = utm[k]; });
      btn.disabled = true;
      fetch(cfg.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(payload) })
        .then(function (r) { if (!r.ok) throw new Error("http " + r.status); done(); })
        .catch(function () {
          btn.disabled = false;
          showError(form, "Un souci technique a bloqué l'inscription. Réessayez dans un instant ou écrivez à " + (cfg.contactEmail || "Fatou") + ".");
        });
    });
  }

  /* ---------- Bouton fixe mobile ---------- */
  function initSticky() {
    var sticky = $(".wb_sticky"), hero = $(".wb_hero");
    if (!sticky || !hero || !("IntersectionObserver" in window)) return;
    var heroOut = false, seen = [];
    var update = function () { sticky.classList.toggle("is_visible", heroOut && seen.length === 0); };
    new IntersectionObserver(function (en) { heroOut = !en[0].isIntersecting && en[0].boundingClientRect.top < 0; update(); }).observe(hero);
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        var i = seen.indexOf(x.target);
        if (x.isIntersecting && i < 0) seen.push(x.target);
        if (!x.isIntersecting && i >= 0) seen.splice(i, 1);
      });
      update();
    });
    $$(".wb_form_card").forEach(function (f) { io.observe(f); });
    $$("a[href='#inscription']").forEach(function (a) {
      a.addEventListener("click", function () { setTimeout(function () { var i = $("#inscription input"); if (i) i.focus({ preventScroll: true }); }, 450); });
    });
  }

  /* ---------- Page de remerciement ---------- */
  function utcStamp(ms) { return new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""); }
  function icsEscape(s) { return String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n"); }
  function initThanks() {
    var page = $(".wb_thanks");
    if (!page) return;
    var prenom = "", email = "", mode = "";
    try { prenom = sessionStorage.getItem("wb_prenom") || ""; email = sessionStorage.getItem("wb_email") || ""; mode = sessionStorage.getItem("wb_mode") || ""; } catch (e) {}
    $$("[data-prenom]").forEach(function (el) { el.textContent = prenom ? ", " + prenom : ""; });
    if (mode === "ended") document.body.setAttribute("data-state", "ended");
    track("thanks_view");

    var title = "Webinar : De l'idée au business rentable, 7 secrets d'entrepreneurs qui réussissent";
    var details = cfg.liveUrl ? "Lien pour rejoindre le live : " + cfg.liveUrl : "Le lien de connexion vous sera envoyé par email avant le live.";
    var s = utcStamp(startMs), e = utcStamp(endMs);
    var g = $("[data-cal=google]"), o = $("[data-cal=outlook]"), ics = $("[data-cal=ics]");
    if (g) g.href = "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(title) + "&dates=" + s + "/" + e + "&details=" + encodeURIComponent(details) + "&location=" + encodeURIComponent(cfg.liveUrl || "En ligne");
    if (o) o.href = "https://outlook.live.com/calendar/0/deeplink/compose?path=%2Fcalendar%2Faction%2Fcompose&rru=addevent&subject=" + encodeURIComponent(title) + "&startdt=" + encodeURIComponent(new Date(startMs).toISOString()) + "&enddt=" + encodeURIComponent(new Date(endMs).toISOString()) + "&body=" + encodeURIComponent(details) + "&location=" + encodeURIComponent(cfg.liveUrl || "En ligne");
    if (ics) {
      var file = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//iamfatou.com//webinar//FR", "BEGIN:VEVENT",
        "UID:webinar-7-secrets-" + s + "@iamfatou.com", "DTSTAMP:" + utcStamp(Date.now()), "DTSTART:" + s, "DTEND:" + e,
        "SUMMARY:" + icsEscape(title), "DESCRIPTION:" + icsEscape(details), "LOCATION:" + icsEscape(cfg.liveUrl || "En ligne"),
        "END:VEVENT", "END:VCALENDAR"].join("\r\n");
      ics.href = URL.createObjectURL(new Blob([file], { type: "text/calendar;charset=utf-8" }));
      ics.setAttribute("download", "webinar-7-secrets.ics");
    }

    // Liens à fournir : bouton inactif + repère visible
    $$("[data-wb-link]").forEach(function (a) {
      var v = cfg[a.getAttribute("data-wb-link")];
      if (v) { a.href = v; a.target = "_blank"; a.rel = "noopener"; return; }
      a.setAttribute("aria-disabled", "true");
      a.addEventListener("click", function (ev) { ev.preventDefault(); });
      var m = document.createElement("p");
      m.className = "wb_missing"; m.textContent = a.getAttribute("data-missing-label");
      a.insertAdjacentElement("afterend", m);
    });

    // Copier l'adresse d'envoi
    var cp = $("[data-copy-address]");
    if (cp) cp.addEventListener("click", function () {
      if (!cfg.sendAddress) return;
      navigator.clipboard && navigator.clipboard.writeText(cfg.sendAddress).then(function () { cp.textContent = "Adresse copiée"; });
    });

    // Question facultative, en un clic
    $$("[data-stage]").forEach(function (b) {
      b.addEventListener("click", function () {
        $$("[data-stage]").forEach(function (x) { x.classList.remove("is_on"); });
        b.classList.add("is_on");
        var msg = $(".wb_msg", b.closest(".wb_step"));
        if (!cfg.formEndpoint) { msg.textContent = "Merci !"; return; }
        fetch(cfg.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ email: email, prenom: prenom, stade_du_projet: b.getAttribute("data-stage"), tag: cfg.formTag, _subject: "Webinar : stade du projet" }) })
          .then(function () { msg.textContent = "Merci, c'est noté !"; })
          .catch(function () { msg.textContent = "Merci ! (la réponse n'a pas pu être enregistrée)"; });
      });
    });

    // Partage
    var url = cfg.pageUrl || location.origin + "/fr/webinaire-7-secrets/";
    var li = $("[data-share=linkedin]"), wa = $("[data-share=whatsapp]"), cl = $("[data-share=copy]");
    if (li) li.href = "https://www.linkedin.com/sharing/share-offsite/?url=" + encodeURIComponent(url);
    if (wa) wa.href = "https://wa.me/?text=" + encodeURIComponent("Un webinar gratuit pour débloquer une idée de business : " + url);
    if (cl) cl.addEventListener("click", function () {
      navigator.clipboard && navigator.clipboard.writeText(url).then(function () { cl.textContent = "Lien copié"; });
    });
  }

  /* ---------- Démarrage ---------- */
  applyConfig();
  setState();
  initConsent();
  track("page_view");
  if ($("[data-cd]")) { tick(); setInterval(tick, 1000); }
  $$("form[data-wb-form]").forEach(initForm);
  initSticky();
  initThanks();
})();
