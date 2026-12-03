/*
 * WEBINAR "De l'idée au business rentable" : TOUT CE QU'IL FAUT REMPLIR EST ICI.
 *
 * Les pages /fr/webinaire-7-secrets/ et /fr/webinaire-7-secrets/merci/ lisent
 * ce fichier. Les textes déjà présents dans le HTML sont des valeurs par défaut
 * identiques à celles ci-dessous : si vous changez une valeur ici, la page
 * l'affiche à la place (la date et l'heure doivent aussi être corrigées dans le
 * HTML si vous voulez que le texte soit juste sans JavaScript, voir la checklist).
 *
 * Une valeur vide ("") signifie "pas encore fournie" : la page affiche alors un
 * repère orange à remplacer, bien visible.
 */
window.WEBINAR_CONFIG = {
  /* ---------- 1. DATE ET HEURE (fuseau Europe/Paris, hiver = +01:00) ---------- */
  start: "2027-01-19T12:00:00+01:00",
  end: "2027-01-19T13:00:00+01:00",
  dateLong: "mardi 19 janvier 2027",
  timeLabel: "12h",
  timeRange: "12h à 13h",
  timezoneLabel: "heure de Paris",
  durationLabel: "1 heure",

  /* ---------- 2. LIEN DU LIVE (Zoom, Teams, Livestorm...) ---------- */
  liveUrl: "", // À FOURNIR

  /* ---------- 3. COLLECTE DES INSCRIPTIONS ---------- */
  // URL qui reçoit prénom + email (Systeme.io, Brevo, outil d'emailing KEDGE,
  // webhook Zapier...). Le formulaire envoie du JSON en POST.
  // PROVISOIRE : l'endpoint Formspree du formulaire de contact du site. Les
  // inscriptions arrivent alors dans la boîte mail de Fatou, sans email de
  // confirmation automatique. À remplacer par l'outil d'emailing définitif.
  formEndpoint: "https://formspree.io/f/xpqvdrol",
  formTag: "webinar-7-secrets",
  formTagEnded: "webinar-prochaine-session", // formulaire affiché après le live
  thanksUrl: "/fr/webinaire-7-secrets/merci/",
  pageUrl: "https://www.iamfatou.com/fr/webinaire-7-secrets/",

  /* ---------- 4. PAGE DE REMERCIEMENT ---------- */
  whatsappUrl: "", // À FOURNIR : lien de la communauté WhatsApp des inscrits
  sendAddress: "", // À FOURNIR : adresse d'envoi des emails (à ajouter aux contacts)

  /* ---------- 5. TEXTES À VALIDER ---------- */
  // Phrase affichée sous le bouton. Exemples :
  //   "Le replay sera envoyé aux inscrits."
  //   "Pas de replay, c'est en direct uniquement."
  replayNote: "",
  // Réponse courte à "Il y a un replay ?" au-dessus du bouton final.
  replayAnswer: "",
  // Responsable du traitement des données (RGPD). Ex. : "Fatou Ndiaye" ou "KEDGE Business School".
  controller: "",

  /* ---------- 6. LIENS LÉGAUX ---------- */
  legalUrl: "/legal-notice/",
  privacyUrl: "/privacy-policy/",
  contactEmail: "fatou@iamfatou.com",

  /* ---------- 7. MESURE (désactivée tant que provider est vide) ----------
   * Aucun traceur n'est chargé sans le consentement du visiteur (bandeau
   * Accepter / Refuser affiché seulement si un outil est configuré ici).
   * provider : "ga4" | "plausible" | ""
   * id       : "G-XXXXXXXXXX" (GA4) ou "iamfatou.com" (Plausible)
   * linkedinPartnerId : identifiant du pixel LinkedIn Insight Tag (optionnel)
   */
  analytics: {
    provider: "",
    id: "",
    linkedinPartnerId: "",
  },
};
