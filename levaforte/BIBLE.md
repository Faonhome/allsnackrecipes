# Bible du projet

Document de référence du projet. Tout ce qui est décidé est ici ; ce qui ne l'est pas est marqué « à décider ».
Dernière mise à jour : 16 décembre 2026.

Légende des chiffres : **[F]** fait vérifié avec source, **[E]** estimation, **[H]** hypothèse à mesurer.

---

## 1. Le projet en une page

- **Quoi :** un média de cuisine pour les femmes de plus de 50 ans, d'abord en Italie.
- **Promesse :** « Pancia leggera, corpo forte » (ventre léger, corps fort).
- **Contexte :** la ménopause est le contexte, jamais l'étiquette. Le mot n'apparaît ni dans le nom ni dans les publicités.
- **Moteur :** les recettes attirent, la liste email retient, nos propres produits rapportent.
- **Ordre des revenus :** programme digital, puis affiliation en appoint, puis marque propre.
- **Règle d'or :** on ne paie pas de publicité tant qu'un email ne rapporte pas au moins ce qu'il coûte.

---

## 2. La marque

### 2.1 Nom

**Nom retenu : Levaforte.** Domaine `levaforte.com` réservé chez Cloudflare le 16 décembre 2026. Le site porte ce nom ; il se change à un seul endroit (`content/site.js`, champs `name` et `url`).

Déclinaisons possibles : « Levaforte Cucina » pour le média, « Levaforte » seul sur le produit.

**Critères qui ont guidé le choix**

1. Se prononce et s'écrit de la même façon en italien, français, espagnol et anglais.
2. Aucun accent, aucune lettre double, aucun son ambigu (pas de « ce/ci », « gn », « ch », « j », « h »).
3. Neuf lettres au plus, en un seul mot.
4. Peut figurer sur une boîte de complément comme sur un site de recettes.
5. Ne contient pas « meno » ni un mot de maladie.
6. Le `.com` est libre et aucune marque identique n'apparaît dans une recherche.

**Candidats étudiés** (`.com` libre au registre le 16 décembre 2026 [F] ; aucune marque identique trouvée par recherche web [F])

| Rang | Nom | Pourquoi | Limite |
|---|---|---|---|
| 1 | **Levaforte** | Reprend la promesse en un mot : « leva/lieve/léger » et « forte ». « Forte » est un suffixe classique de pharmacie, compris dans les quatre langues. | Le préfixe « Lev- » existe dans des noms de médicaments (lévofloxacine, lévétiracétam). |
| 2 | **Tonaviva** | « Tonus » et « viva » : évoque l'énergie et la force. Très facile à dire. | Moins lié à la cuisine et à la légèreté. |
| 3 | **Vivalina** | Doux, féminin, très simple à taper. | Ne dit rien de la promesse ; proche de marques en « Viva- ». |

**Écartés et pourquoi**

- Vivadona : les Italiennes écriront « donna » avec deux n.
- Tenaviva : « Tena » est une marque de protections urinaires.
- Levora, Vigora, Levita : noms de médicaments existants ou trop proches.
- Presque tous les noms de six ou sept lettres (Vitalma, Vivalma, Valmora, Lumara, Almeva...) : `.com` déjà pris.

**Autres noms au `.com` libre, en réserve :** Fortaviva, Levaviva, Levafort, Levifort, Fortelma, Tonalma, Orlevia, Forlevia, Vivabena, Levalina, Fortaluna.

**Encore à faire pour protéger le nom** (non vérifié à ce jour)

- Recherche de marque sur TMview (EUIPO), classes 5 (compléments), 29 et 30 (aliments), 41 (édition).
- Disponibilité du `.it`, `.fr`, `.es` et des comptes Facebook, Instagram, YouTube.
- Réserver les comptes sociaux au nom « levaforte ».

### 2.2 Ton

- On parle comme une amie qui cuisine bien, pas comme un médecin ni comme une vendeuse.
- Tutoiement en italien et en espagnol, vouvoiement en français.
- Phrases courtes, mots de tous les jours, aucun jargon.
- On dit ce que l'on fait, pas ce que cela « guérit ».

### 2.3 Ce que l'on ne dit jamais

- « Guérit », « soigne », « élimine », « brûle les graisses », « détox ».
- « À la place de » pour un complément : toujours « en complément ».
- Un avant-après, un témoignage de résultat chiffré, un faux expert.
- « Sei in menopausa? » ou toute phrase qui désigne l'état de santé de la lectrice dans une publicité.

### 2.4 Identité visuelle

**Logo.** Un bol d'où sortent deux feuilles, dans un disque : la cuisine et ce qui pousse. Le nom s'écrit en deux graisses, « Leva » fin et « forte » très gras : la promesse se lit dans le dessin des lettres.

| Fichier (`brand/`) | Usage |
|---|---|
| `logo.svg`, `logo.png` | Logo complet sur fond clair |
| `logo-white.svg`, `logo-white.png` | Logo complet sur fond terracotta ou sur photo sombre |
| `symbol.svg` | Symbole seul : icône du site, petit format |
| `avatar.png` (1080 × 1080) | Photo de profil Facebook, Instagram, TikTok, YouTube |
| `facebook-cover.png` (1640 × 624) | Couverture de la page et du groupe Facebook |
| `youtube-banner.png` (2560 × 1440) | Bannière YouTube |
| `static/og.png` (1200 × 630) | Image affichée quand une page du site est partagée |

**Couleurs**

| Nom | Code | Usage |
|---|---|---|
| Terracotta | `#a8452a` | Logo, boutons, mot « forte » |
| Olive | `#5f6f3a` | Accents, bandeaux |
| Crème | `#fbf6ee` | Fond |
| Encre | `#2b2420` | Texte |

**Polices.** Fraunces pour les titres et le logo (licence libre OFL, fichiers dans `brand/type/`) ; police système sans empattement pour le texte, 18 px au minimum.

**Règles d'usage**

- Ne pas déformer le logo, ni changer ses couleurs, ni le poser sur une photo chargée.
- Laisser autour du logo un vide égal à la moitié de la hauteur du symbole.
- Sur les vidéos : symbole seul en bas à droite, petit.
- Aucune police externe ni outil de suivi chargé sans consentement.

### 2.5 Règles de lisibilité pour les plus de 50 ans

Ces règles s'appliquent au site, aux PDF et aux visuels.

- **Taille :** texte courant à 20 px au minimum sur le site ; un bouton « Testo più grande » passe à 24 px et le choix est mémorisé.
- **Contraste :** texte foncé sur fond clair ; aucun texte gris clair, aucun texte en couleur vive sur blanc.
- **Zones de toucher :** boutons et liens du menu de 48 px de haut au minimum, bien espacés.
- **Liens :** toujours soulignés, jamais signalés par la couleur seule.
- **Navigation :** quatre entrées au plus, toujours visibles (pas de menu caché), page en cours marquée, fil d'Ariane sur chaque page.
- **Recettes :** ingrédients à cocher, étapes numérotées en gros, bouton pour imprimer.
- **Images :** un dessin simple par type de plat tant qu'il n'y a pas de photo ; une photo par recette dès que possible, nette, de près, sur fond clair.
- **Mouvement :** aucune animation, aucun carrousel, aucune fenêtre qui s'ouvre toute seule.
- **Mots :** phrases courtes, mots de tous les jours, une seule action demandée par écran.

---

## 3. L'audience

- **Qui :** femmes italiennes de 45 à 64 ans qui cuisinent tous les jours. Environ 9 millions [E] ; environ 8 millions sur Facebook [E].
- **Leurs deux problèmes de départ :** le ventre (poids, ballonnements, digestion) et la force (énergie, muscles).
- **Ce qu'elles veulent :** des plats de famille allégés, pas un régime.
- **En qui elles ont confiance :** le médecin et le pharmacien pour 65 % d'entre elles [F].
- **Où elles sont :** Facebook d'abord, email ensuite.

---

## 4. Les offres, dans l'ordre

| Étape | Offre | Prix | Déclencheur |
|---|---|---|---|
| 0 | Guide gratuit « 7 cene leggere » contre email | 0 € | Dès le lancement |
| 1 | Programme « 28 giorni » : menus, listes de courses | 12 à 19 € | Jour 30 à 45, dès 300 emails |
| 2 | Un produit affilié, dans les emails | Commission | Mois 2 à 3 |
| 3 | Deuxième offre digitale ou deuxième affilié | — | Mois 4 à 6, selon les clics |
| 4 | Marque propre : stick créatine, fibres, magnésium | À définir | 10 000 emails et conversion prouvée |

Trois produits affiliés au maximum la première année.

---

## 5. La ligne éditoriale

### 5.1 Trois piliers

1. **Cena leggera :** plats chauds et rassasiants pour le soir.
2. **Proteine a ogni pasto :** œufs, légumineuses, poisson, laitages.
3. **Cucina di casa :** ingrédients de supermarché, 30 minutes au plus.

### 5.2 Format d'une recette

- Pour deux personnes, 30 minutes au plus, huit ingrédients au plus, quatre étapes.
- Temps, portions et protéines par portion, toujours précédées de « circa ».
- Un conseil pratique à la fin.
- Aucune allégation santé dans la recette.

### 5.3 Rythme

- Facebook : une vidéo recette courte par jour, qui renvoie au guide gratuit.
- Email : deux par semaine, une recette et une routine.
- Site : chaque recette filmée est publiée en texte.
- Une semaine par mois, un thème secondaire (voir 5.4).

### 5.4 Les thèmes et leur zone

| Zone | Thèmes | Règle |
|---|---|---|
| Verte | Ventre, digestion, sommeil, énergie, muscles, peau | Contenu et produit |
| Orange | Articulations, cheveux, jambes, humeur, bouffées de chaleur | Contenu ; produit seulement si la demande est mesurée |
| Rouge | Fuites urinaires, intimité, cholestérol, glycémie, os, mémoire | Contenu éducatif et « parlane con il medico », aucun produit |

Le thème « muscles » s'ouvre dès le mois 2 ou 3 : il prépare la marque propre.

---

## 6. Les règles d'affiliation

- **Où :** emails (une mention par semaine au plus), page « I miei consigli », avis honnête par produit, groupe sur demande.
- **Jamais :** en publicité directe vers le lien affilié.
- **Mention obligatoire :** « link affiliato », visible, à chaque lien.
- **Formulation :** « in aggiunta all'alimentazione », jamais « al posto di ».
- **Choix du produit :** comparer un produit à forte commission et un produit connu en pharmacie ; le juge est le revenu pour 100 clics.
- **À demander au réseau :** panier moyen réel, taux de ventes validées, durée du cookie, sources de trafic autorisées.
- **Relecture :** rien n'est recommandé sans relecture par une diététicienne ou un test personnel.

---

## 7. Les règles légales et de santé

Écrit de mémoire, non vérifié dans ce projet : à faire valider par un juriste italien avant la première vente.

- **Allégations santé :** seules les allégations autorisées par l'Union européenne peuvent être utilisées (règlement 1924/2006).
- **Compléments :** ne jamais suggérer qu'ils remplacent une alimentation variée.
- **Publicité cachée :** tout lien rémunéré est signalé ; le régulateur italien a renforcé les règles pour les créateurs en 2025 [F].
- **Données personnelles :** on ne demande aucune donnée de santé ; pas de segmentation par symptôme sans consentement explicite.
- **Email :** consentement par case non cochée, lien de désinscription dans chaque email.
- **Marque propre :** un complément vendu en Italie doit être notifié au ministère de la Santé avant la mise sur le marché.
- **Mentions du site :** « non sostituisce il parere del medico » sur chaque page.

---

## 8. Les chiffres et les seuils

### 8.1 À suivre chaque semaine

- Emails captés, et coût par email s'il y a de la publicité.
- Taux d'ouverture et taux de clic des emails.
- Enregistrements et commentaires par vidéo (pas les abonnés).
- Ventes du programme et revenu par email.
- Revenu d'affiliation pour 100 clics.

### 8.2 Décisions [H]

| Échéance | Continuer | Pivoter | Arrêter |
|---|---|---|---|
| 30 jours, sans publicité | 300 emails ou plus, 3 vidéos à plus de 3 fois la médiane | 100 à 300 emails : changer d'angle | Moins de 100 emails et aucune vidéo qui sort du lot |
| 60 jours | Email à 0,80 € ou moins, ouverture à 35 % ou plus | Email entre 0,80 et 1,50 € : refaire les visuels et la page | Email à plus de 1,50 € : couper la publicité |
| 90 jours | Revenu par email supérieur ou égal à son coût | Entre 25 % et 100 % du coût : sans publicité, changer de produit | Moins de 25 % avec 1 000 emails ou plus |

Aucun jugement avant environ 1 000 emails et 30 ventes.

### 8.3 Repères de marché

- 25,1 % des Italiens ont 65 ans ou plus au 1er janvier 2026 [F, Istat, provisoire].
- « 17 millions de femmes en ménopause » : chiffre de presse, pas un chiffre Istat [E].
- 85 % des Italiens ont pris un complément dans l'année ; 65 % suivent médecin ou pharmacien [F, AstraRicerche, mars 2026].
- Facebook : 45,7 millions d'utilisateurs en Italie en juin 2026 [F, NapoleonCat].
- NuviaLab Meno : 49,99 € le flacon [F] ; la commission de 29,40 € suppose un panier de 98 € [E].

---

## 9. Le site

- **Technique :** site statique, généré par `node build.js` dans `public/`, sans dépendance.
- **Langues :** italien (par défaut), français, espagnol, anglais. Une langue vit dans son dossier (`/it/`, `/fr/`...), avec des adresses traduites.
- **Pages :** accueil, liste des recettes, recette, série « Feste leggere », guide gratuit, à propos, confidentialité.
- **Contenu :** 21 recettes par langue (6 de tous les jours, 15 de la série des fêtes).
- **PDF et visuels :** générés par `node guide/make-pdfs.js` (guide gratuit, livret des fêtes, images de marque).
- **Ajouter une langue ou une recette :** voir `README.md`.
- **Contrôle :** la génération s'arrête si une recette est incomplète dans une langue.

---

## 10. Reste à faire

| Priorité | Tâche | Qui |
|---|---|---|
| 1 | Vérifier la marque Levaforte, réserver `levaforte.it` et les comptes sociaux | Toi |
| 1 | Mettre le site en ligne sur Cloudflare Pages | Toi |
| 2 | PDF « 7 cene leggere » : fait (`static/7-cene-leggere.pdf`, 7 pages) ; à faire relire par une native | Fait |
| 2 | Créer les comptes sociaux avec les fiches de l'annexe D et publier selon l'annexe E | Toi |
| 3 | Choisir l'outil d'email et brancher le formulaire | Toi, puis site |
| 4 | Faire relire l'italien par une native | Toi |
| 5 | Photos ou captures vidéo pour les recettes | Toi |
| 6 | Compléter la page de confidentialité (identité légale) | Toi |
| 7 | Trouver la diététicienne ou gynécologue qui relit | Toi |
| 8 | Écrire le programme « 28 giorni » | À faire |

---

## Annexe A. Contrôle avant de publier un contenu

- [ ] La recette respecte le format (5.2).
- [ ] Aucun mot de la liste interdite (2.3).
- [ ] Si un produit est cité : mention « link affiliato », formulation « en complément », thème en zone verte ou orange.
- [ ] Si le thème est en zone rouge : aucun produit, et renvoi vers le médecin.
- [ ] Le contenu renvoie vers le guide gratuit.

## Annexe B. Contrôle avant de dépenser en publicité

- [ ] Le programme s'est déjà vendu à la liste.
- [ ] Le revenu par email est mesuré sur au moins 300 emails.
- [ ] La publicité mène au guide ou au programme, jamais à un lien affilié.
- [ ] Le texte ne désigne pas l'état de santé de la lectrice.
- [ ] Un plafond de dépense est fixé avant le lancement.

## Annexe D. Fiches des profils sociaux

Identifiant visé partout : **@levaforte**. S'il est pris : `@levaforte.cucina`, puis `@levaforte.it`. Disponibilité non vérifiée.
Photo de profil : `brand/avatar.png` sur tous les réseaux.
Lien partout : `https://levaforte.com/it/guida-gratuita/`

### Facebook (page)

- **Nom :** Levaforte
- **Catégorie :** Cucina (ou « Sito web di cucina »)
- **Présentation (101 caractères au plus) :** Cene leggere e ricche di proteine per le donne dopo i 50. Una ricetta al giorno.
- **Couverture :** `brand/facebook-cover.png`
- **Bouton :** « Iscriviti » vers le guide gratuit

### Facebook (groupe, à ouvrir vers 300 abonnées)

- **Nom :** Levaforte · Cucina leggera dopo i 50
- **Description :** Un gruppo per scambiarci ricette leggere, idee per la cena e piccole abitudini che fanno stare bene dopo i 50. Niente diete estreme, niente giudizi. Non diamo consigli medici: per la salute, parla sempre con il tuo medico.
- **Règles :** rispetto, niente pubblicità, niente consigli medici.

### Instagram

- **Nom :** Levaforte · Cucina dopo i 50
- **Bio (150 caractères au plus) :**

```
Pancia leggera, corpo forte 🌿
Cene leggere e ricche di proteine per le donne dopo i 50.
Una ricetta al giorno.
👇 7 cene leggere, gratis
```

- **Catégorie :** Cucina
- **Stories à la une :** Ricette · Feste · Guida gratis

### TikTok

- **Nom :** Levaforte
- **Bio (80 caractères au plus) :** Cene leggere e proteiche per donne dopo i 50. Una ricetta al giorno 🌿

### YouTube (pour les Shorts)

- **Nom :** Levaforte
- **Description :** Cucina per le donne dopo i 50: cene leggere e piatti ricchi di proteine, con ingredienti semplici e pronti in 30 minuti. Una ricetta nuova ogni giorno. Guida gratuita «7 cene leggere» su levaforte.com.
- **Bannière :** `brand/youtube-banner.png`

### Modèle de légende pour une vidéo recette

```
[Nome della ricetta] 🍽️
Pronta in [X] minuti, circa [Y] g di proteine a porzione.

Ingredienti per 2:
[lista]

La ricetta completa è su levaforte.com
Salva il video per stasera 💛

#cenaleggera #ricetteleggere #ricetteproteiche #ricettefacili #cucinaitaliana #dopoi50
```

Demander d'enregistrer la vidéo plutôt que de « liker » : les enregistrements sont le chiffre que l'on suit.

## Annexe E. Calendrier « Feste leggere », du 17 au 31 décembre

Une vidéo par jour, même recette sur Facebook, Instagram, TikTok et YouTube Shorts. Les 15 recettes sont déjà sur le site et dans le livret `feste-leggere.pdf`.

| Date | Jour | Recette | Angle de la vidéo |
|---|---|---|---|
| 17 déc. | 1 | Crema di zucca e cannellini | Lancement de la série |
| 18 déc. | 2 | Zuppa di ceci e cavolo nero | La soupe des soirs froids |
| 19 déc. | 3 | Filetti di orata con carciofi | Répétition avant la Vigilia |
| 20 déc. | 4 | Tartine di segale, salmone e ricotta | L'antipasto en 10 minutes |
| 21 déc. | 5 | Involtini di bresaola, ricotta e rucola | Sans cuisson |
| 22 déc. | 6 | Pastina in brodo con pollo | Le plat qui réconforte |
| 23 déc. | 7 | Calamari in umido con piselli | Idée pour la Vigilia |
| 24 déc. | 8 | Gamberi al forno agli agrumi | La Vigilia |
| 25 déc. | 9 | Scaloppine di tacchino all'arancia | Le plat de Noël qui ne pèse pas |
| 26 déc. | 10 | Frittata del giorno dopo | Santo Stefano, on ne jette rien |
| 27 déc. | 11 | Zuppa di orzo e verdure | Repartir après les fêtes |
| 28 déc. | 12 | Insalata di ceci, tonno e cipolla rossa | Dix minutes, tout du placard |
| 29 déc. | 13 | Vellutata di cavolfiore con uova | Crémeux sans crème |
| 30 déc. | 14 | Pollo alla cacciatora leggero | Le classique du dimanche |
| 31 déc. | 15 | Lenticchie in umido di Capodanno | Les lentilles qui portent bonheur |

**Les PDF de la période**

- Dès le 17 décembre : « 7 cene leggere », le guide gratuit permanent.
- Le 22 décembre : annoncer le livret « Feste leggere » (15 recettes), à temps pour les courses de Noël.
- Début janvier : un troisième PDF sur le thème « ripartire dopo le feste », à écrire.

## Annexe C. Sources

- Istat, Indicatori demografici 2025 : https://www.istat.it/wp-content/uploads/2026/03/Report_Indicatori-demografici_Anno-2025.pdf
- LaPresse, enquête AstraRicerche sur les compléments : https://www.lapresse.it/salute/2026/03/17/integratori-per-oltre-35-mln-di-italiani-i-piu-gettonati-per-lenergia-e-le-difese-immunitarie/
- NapoleonCat, Facebook en Italie, juin 2026 : https://stats.napoleoncat.com/facebook-users-in-italy/2026/06/
- NuviaLab, catalogue officiel : https://nuvialab.com/it/c/benessere-e-salute
- AGCOM, règles pour les créateurs de contenu (2025) : https://www.agcom.it/sites/default/files/media/allegato/2025/197_25_cons_allegato%20A_linee%20guida.pdf
- MeteoWeb, « 17 millions de femmes en ménopause » : https://www.meteoweb.eu/2025/05/italia-17-milioni-donne-menopausa-prevenire-sintomi-tabu/1001796445/
