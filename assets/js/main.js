/* =====================================================
   A til Å Regnskap AS – skript
   1) Redigerbare opplysninger  2) Meny  3) Skjema  4) GSAP-animasjoner
   ===================================================== */
(function () {
  "use strict";

  /* ---------- 1) Fyll inn opplysninger fra content.js ---------- */
  var S = window.SITE || {};
  document.querySelectorAll("[data-site]").forEach(function (el) {
    var v = S[el.getAttribute("data-site")];
    if (v) el.textContent = v;
  });
  document.querySelectorAll("[data-link]").forEach(function (el) {
    var k = el.getAttribute("data-link");
    if (k === "phone" && S.phone) el.href = "tel:+47" + S.phone.replace(/\D/g, "");
    if (k === "email" && S.email) el.href = "mailto:" + S.email;
  });
  var yr = document.getElementById("year");
  if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- 2) Mobilmeny ---------- */
  var burger = document.getElementById("burger");
  var nav = document.getElementById("nav");
  function closeNav() {
    nav.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Åpne meny");
  }
  burger.addEventListener("click", function () {
    var open = nav.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Lukk meny" : "Åpne meny");
  });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) closeNav(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeNav(); });

  /* ---------- 3) Kontaktskjema – Formspree ---------- */
  var form = document.getElementById("contact-form");
  var status = document.getElementById("form-status");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = form.elements, ok = true;
    ["navn", "epost", "melding"].forEach(function (n) {
      var bad = !f[n].value.trim() || (n === "epost" && !/^\S+@\S+\.\S+$/.test(f[n].value));
      f[n].classList.toggle("is-invalid", bad);
      f[n].setAttribute("aria-invalid", bad ? "true" : "false");
      if (bad) ok = false;
    });
    if (!ok) { status.textContent = "Fyll ut navn, e-post og spørsmål, så er vi i mål."; return; }

    var emne = (form.querySelector('input[name="emne"]:checked') || {}).value || "Henvendelse";
    var data = {
      navn: f.navn.value,
      telefon: f.telefon.value,
      epost: f.epost.value,
      emne: emne,
      melding: f.melding.value
    };

    status.textContent = "Sender…";
    fetch("https://formspree.io/f/mdezklev", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(data)
    })
    .then(function (res) { return res.json().then(function (json) { return { ok: res.ok, json: json }; }); })
    .then(function (r) {
      if (r.ok) {
        status.textContent = "Takk! Vi tar kontakt med deg snart.";
        form.reset();
      } else {
        status.textContent = "Noe gikk galt. Prøv igjen eller send e-post direkte til oss.";
      }
    })
    .catch(function () {
      status.textContent = "Kunne ikke sende skjemaet. Sjekk internettforbindelsen og prøv igjen.";
    });
  });

  /* ---------- 4) GSAP – rolige, subtile animasjoner ----------
     Innholdet er alltid synlig hvis GSAP ikke lastes eller bruker har valgt redusert bevegelse. */
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!window.gsap || !window.ScrollTrigger || reduce) return;

  gsap.registerPlugin(ScrollTrigger);
  var EASE = "power3.out";

  // Header får tynn kant når man har scrollet
  ScrollTrigger.create({
    start: 12,
    onUpdate: function (self) {
      document.querySelector(".site-header").classList.toggle("is-scrolled", self.scroll() > 12);
    }
  });

  // Hero: tekst glir rolig inn
  gsap.from("[data-hero]", { y: 22, opacity: 0, duration: 0.8, ease: EASE, stagger: 0.09, delay: 0.1 });
  gsap.from("[data-hero-media]", { y: 36, opacity: 0, duration: 1, ease: EASE, delay: 0.45 });

  // Hero-bilde: svak parallakse (lav verdi så ingen i gruppebildet beskjæres)
  gsap.set(".hero__media img", { scale: 1.04 });
  gsap.to(".hero__media img", {
    yPercent: 2, ease: "none",
    scrollTrigger: { trigger: ".hero__media", start: "top bottom", end: "bottom top", scrub: true }
  });

  // Enkeltelementer
  gsap.utils.toArray("[data-reveal]").forEach(function (el) {
    gsap.from(el, { y: 26, opacity: 0, duration: 0.8, ease: EASE,
      scrollTrigger: { trigger: el, start: "top 88%", once: true } });
  });

  // Grupper (kort, lister) – kommer inn etter hverandre
  gsap.utils.toArray("[data-stagger]").forEach(function (group) {
    gsap.from(group.children, { y: 24, opacity: 0, duration: 0.7, ease: EASE, stagger: 0.09,
      scrollTrigger: { trigger: group, start: "top 88%", once: true } });
  });

  // Gjør at lazy-bilder ikke forskyver triggerpunkter
  window.addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
