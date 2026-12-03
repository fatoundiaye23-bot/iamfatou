# Webinar « 7 secrets » : ce qu'il reste à fournir

Tout se règle dans `wp-content/themes/iam-fatou/js/webinar-config.js` (valeurs vides = repère orange visible sur la page).
Couleurs, typos et pictos : variables en haut de `wp-content/themes/iam-fatou/css/webinar.css`.

## Bloquant avant d'annoncer la page
1. Lien du live (Zoom, Teams, Livestorm...) : `liveUrl`
2. Outil d'inscription et d'emailing (endpoint reçu en JSON) : `formEndpoint`. Provisoire : le Formspree du site, les inscriptions arrivent dans la boîte de Fatou, sans email de confirmation automatique.
3. Lien de la communauté WhatsApp : `whatsappUrl`
4. Adresse d'envoi des emails (à ajouter aux contacts) : `sendAddress`
5. Réponse replay : `replayNote` (sous le bouton) et `replayAnswer` (Q&A finale)
6. Responsable du traitement RGPD (Fatou ou KEDGE) : `controller`, et pages mentions légales / confidentialité à jour
7. Retirer `noindex, nofollow` dans le `<head>` de `index.html` au lancement

## Contenu
- 4e chiffre de la section « Qui suis-je ? » (valeur et libellé)
- Logo KEDGE + accord d'utilisation
- Charte de Cyrielle (couleurs, typos, pictos) : à brancher sur les variables CSS
- Photo officielle (provisoire : photo de la page École de l'Audace)
- Image de partage 1200 x 630 (balise `og:image`)
- Version WebP des images (non faite ici, pas d'outil de conversion)

## Mesure
- Outil de mesure (GA4 ou Plausible) et pixel LinkedIn : bloc `analytics`. Rien ne se charge sans consentement.

## À confirmer
- Année 2027, heure 12h-13h (heure de Paris)
- Le titre « Réservez votre place » de la section finale a été ajouté (absent du brief)
- Après le 19 janvier, la page passe seule en mode « Le webinar est terminé » avec inscription à la prochaine session (tag différent)
