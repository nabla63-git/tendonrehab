# Programme ski

Application Android personnelle pour suivre le programme de 4 semaines (retour au ski après rupture du tendon d'Achille, renforcement du dos).

- Séance du jour selon le jour de la semaine et la semaine du programme
- Alarme quotidienne qui sonne toutes les 5 minutes jusqu'à « Je commence » (ou « Repos aujourd'hui »)
- Minuteur et chronomètre pour les temps de pose
- Notes par exercice et par jour, historique
- Tests tous les 14 jours avec suivi de la symétrie des mollets

## Compilation

Chaque push sur `main` lance GitHub Actions : l'APK signée est publiée dans la release `latest` et en artefact du run.

La clé de signature (`keystore/`) est versionnée pour que chaque nouvelle APK s'installe par-dessus l'ancienne sans perdre les données. Garde ce dépôt privé.
