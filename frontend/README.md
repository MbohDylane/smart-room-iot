# SmartRoom • Équipe 10B

Depuis frontend, avec Node 22.12+ ou Node 24+, exécuter npm ci puis npm run dev.
Ouvrir http://127.0.0.1:5173. Le proxy Vite transmet /api au backend sur 127.0.0.1:5050.
Lancer le backend, MongoDB, Mosquitto et le relais TLS pour tester la carte.
La connexion utilise le compte ADMIN existant. Le jeton reste en mémoire et disparaît au rechargement.
Ne jamais copier de secrets dans le frontend ou dans Git.

## Vérification
- Tester une connexion refusée puis le compte admin.
- Comparer la dernière ligne avec MongoDB et attendre 15 secondes.
- Basculer entre température et humidité. Le graphique montre les 30 derniers points de la source sélectionnée parmi les 100 mesures reçues.
- Allumer puis éteindre la LED et vérifier les lignes GPIO du moniteur série. Le choix de la source filtre seulement les mesures.
- Tester la déconnexion et la mise en page mobile.
- npm run build produit dist. npm run preview permet de le vérifier localement.

## Participation
Base React/Vite préparée avec assistance IA. Conserver un premier commit de référence distinct, après vérification des fichiers déjà indexés. Chaque participant commit ses propres modifications avec son identité. Exemples de tâches pour le binôme : tests des erreurs réseau, filtre par période, export CSV. Ne pas inclure les fichiers du backend déjà indexés dans un commit frontend.
