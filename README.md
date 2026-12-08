# FISARMEMENT — applications

Applications natives du portail https://fisarmement-unilasalle.netlify.app :
Windows (.exe installable ou portable), macOS (.dmg universel), Linux (AppImage, .deb) et Android (.apk).

Les paquets sont construits automatiquement par GitHub Actions à chaque étiquette `v*`
(`.github/workflows/release.yml`) et publiés dans les *Releases* du dépôt.
Liens stables : `https://github.com/kerobero0311/fisarmement-applications/releases/latest/download/<fichier>`.

- `main.js` : fenêtre Electron (liens externes dans le navigateur, page hors ligne, fenêtre mémorisée, menu).
- `capacitor.config.json` : application Android (Capacitor) qui ouvre le portail.
- iPhone / iPad : application web installable (Safari → Partager → Sur l'écran d'accueil).

Nouvelle version : modifier `version` dans `package.json`, puis `git tag v1.0.1 && git push --tags`.

## État au 04/12/2026

- Dépôt public : https://github.com/kerobero0311/fisarmement-applications (branche `main`).
- Publication : `Claude\Lanceurs\FISARMEMENT_TOUT_PUBLIER.bat` (portail Netlify, puis `PUBLIER_APPLICATIONS.bat`).
- Portail : dossier voisin `Projects\FISARMEMENT` (Netlify, compte du projet dans `deploiement\projet.bat`).
