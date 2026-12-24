# Smart Room Management System · API REST

**Sujet 10 · Équipe B · MBOH DYLANE et OKA KOFFI JACOB**

L’ESP32 publie toutes les 15 secondes des valeurs simulées. Le backend Express les valide et les enregistre dans MongoDB. L’interface React lit ces données et pilote la LED physique sur GPIO 2 via Mosquitto.

[Contrat OpenAPI 3.0.3](./openapi.json) · [Interface Swagger à servir localement](./swagger.html)

## Démarrage du serveur

Depuis la racine du dépôt, avec Node.js et npm installés, une base MongoDB accessible et un courtier MQTT actif, exécuter dans PowerShell :

```powershell
cd backend
npm ci
if (!(Test-Path .env)) { New-Item .env -ItemType File }
notepad .env
```

Conserver la configuration existante si elle fonctionne. Pour une installation neuve, renseigner ces variables dans le fichier local. Remplacer les valeurs entre chevrons et utiliser les mêmes sujets MQTT que sur la carte

```dotenv
PORT=5050
MONGO_URI=<URI MongoDB sans identifiants>
MONGO_DB=smartroom_db
MONGO_USER=<utilisateur MongoDB>
MONGO_PASSWORD=<mot de passe MongoDB>
JWT_SECRET=<secret aléatoire privé>
MQTT_URL=mqtt://127.0.0.1:1883
MQTT_USERNAME=<utilisateur MQTT>
MQTT_PASSWORD=<mot de passe MQTT>
MQTT_TOPIC=<sujet des mesures>
MQTT_LED_TOPIC=<sujet des commandes>
```

MongoDB utilise la base d’authentification `admin`. L’adresse MQTT ci-dessus correspond au courtier local vu du backend. La carte doit utiliser une adresse joignable depuis son Wi-Fi. Ne jamais publier le fichier `.env`, les identifiants Wi-Fi ou des captures contenant un JWT.

Créer le compte uniquement lors de la première installation avec `node scripts/seedAdmin.js`. Lancer ensuite `node server.js`. Vérifier [la santé HTTP](http://127.0.0.1:5050/api/health) et contrôler séparément la connexion MQTT dans le terminal.

## Routes

Base locale : `http://127.0.0.1:5050`. Les réponses sont en JSON. Toute route ADMIN exige aussi un JWT valide.

| Méthode | Chemin | Accès | Fonction |
|---|---|---|---|
| GET | `/` | public | Identifier le service |
| GET | `/api/health` | public | Vérifier la disponibilité HTTP |
| POST | `/api/auth/login` | public | Obtenir un JWT valable une heure |
| GET | `/api/auth/me` | JWT | Lire le profil connecté |
| GET | `/api/measurements` | ADMIN | Lire les 100 derniers relevés au maximum |
| GET | `/api/measurements/latest` | ADMIN | Lire le relevé le plus récent |
| POST | `/api/led/on` | ADMIN | Allumer la LED via MQTT |
| POST | `/api/led/off` | ADMIN | Éteindre la LED via MQTT |

## Essai avec Postman

1. Envoyer `POST /api/auth/login` avec **Body → raw → JSON** et le corps ci-dessous. Remplacer le mot de passe localement (1 à 72 caractères).
2. Récupérer le champ `token` de la réponse 200. Dans **Authorization → Bearer Token**, coller uniquement sa valeur. En HTTP, cela produit `Authorization: Bearer <JWT>`.
3. Vérifier le rôle via `GET /api/auth/me`, puis lire les deux routes de mesures. Sans jeton, la même lecture doit renvoyer 401.
4. Carte connectée, envoyer les deux POST de la LED sans corps, d’abord ON puis OFF. Vérifier visuellement la LED bleue.

```json
{"email":"admin@smartroom.test","password":"lebigfbsjacob"}
```

### Lecture des résultats

L’historique renvoie `{ "success": true, "count": 0, "data": [] }` si la base est vide. Sinon, les documents sont triés par `timestamp` décroissant. La route `latest` renvoie un seul objet dans `data`. Exemple abrégé :

```json
{"success":true,"data":{"deviceId":"ESP32_01","temperature":31,"humidity":72,"source":"simulated","timestamp":"2026-12-23T16:50:22.000Z"}}
```

Les cinq champs internes forment aussi le message MQTT de télémétrie. L’identifiant comporte 1 à 64 caractères, la température va de −50 à 100 °C, l’humidité de 0 à 100 % et la source vaut `real` ou `simulated`. La date est en UTC.

```json
{"success":true,"message":"Commande envoyée au serveur MQTT","command":"ON"}
```

Pour l’extinction, `command` vaut `OFF`. Le statut 200 confirme la publication MQTT (QoS 1, retain désactivé). L’état physique reste à contrôler sur la carte.

## Erreurs

Exemple sans jeton : `{"message":"Authentification obligatoire"}`.

| HTTP | Interprétation |
| 400 | Format des identifiants incorrect |
| 401 | Identifiants refusés ou jeton absent, expiré ou invalide |
| 403 | Rôle ADMIN requis |
| 404 | Aucune mesure |
| 500 | Erreur interne ou configuration manquante |
| 502 | Échec de publication MQTT |
| 503 | Courtier MQTT déconnecté |
| 504 | Délai de publication dépassé (10 s) |

## Swagger UI en local

Garder les trois fichiers de documentation ensemble dans un dossier dédié, par exemple `docs/api/`. Arrêter temporairement Vite pour libérer le port 5173 et laisser le backend actif. Dans un second terminal ouvert dans ce dossier, avec Python 3 et npm :

```powershell
npm install --no-save --package-lock=false --ignore-scripts --prefix . swagger-ui-dist@5
python -m http.server 5173 --bind 127.0.0.1
```

Ouvrir [Swagger UI](http://localhost:5173/swagger.html) avec le nom **localhost** autorisé par CORS. Utiliser **Try it out** sur la connexion, puis **Authorize** avec le JWT seul. Les routes LED exécutent des commandes réelles. Fermer la session avec **Logout** puis arrêter le serveur de documentation avec Ctrl+C avant de relancer Vite.

Pour GitHub, garder `README.md`, `openapi.json` et `swagger.html` ensemble. Exclure `node_modules/`. Le JSON est également importable seul dans un outil compatible OpenAPI.
