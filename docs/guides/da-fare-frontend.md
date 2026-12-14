---
title: Da fare nel frontend
---

# Funzionalità disponibili nel backend, non ancora nel frontend

Elenco delle funzionalità già presenti nel backend che il frontend non usa ancora, nemmeno in sviluppo. Per ciascuna: che cosa va costruito, quali chiamate servono e dove sta il dettaglio. Quando una voce è completa nel frontend va tolta da questa pagina.

Tre convenzioni valgono per tutte:

- Le risposte di accesso sono sempre quelle di `signin`: token JWT nel corpo, refresh token nel cookie `HttpOnly` (le chiamate devono inviare i cookie).
- I campi binari di WebAuthn viaggiano in **base64url**, in entrambe le direzioni.
- Percorsi e contratti completi sono nella [API Reference](/api/formando-percorsi-api).

## 1. Accesso con collegamento ricevuto per email

Guida: [Autenticazione](/guides/autenticazione#accesso-con-collegamento-ricevuto-per-email).

| Cosa costruire | Come |
| --- | --- |
| Modulo «Accedi con un collegamento» nella pagina di accesso | Email e categoria, poi `POST /api/auth/magic-link/request`. Risponde sempre `200`: mostrare sempre «se l'indirizzo è registrato, riceverai un'email». `400` solo per email non valida o categoria mancante. |
| Pagina `/login/magic` | Legge `?token=` dall'indirizzo e lo invia con `POST /api/auth/magic-link/signin` (deve essere una `POST` fatta dalla pagina, non un redirect: così uno scanner di posta non spende il token). Con `200` si procede come dopo `signin`; con `401` («scaduto o già usato») si offre di richiederne un altro. |

Il collegamento vale 15 minuti, si usa una volta sola e porta alla pagina usando `FRONTEND_URL`.

## 2. Accesso con passkey

Guida: [Autenticazione](/guides/autenticazione#accesso-con-passkey).

| Cosa costruire | Come |
| --- | --- |
| Pulsante «Accedi con passkey» | `POST /api/auth/passkey/login/options`, decodifica `challenge` (e `allowCredentials[].id` se presenti), `navigator.credentials.get({ publicKey })`, poi `POST /api/auth/passkey/login/verify` con `category`, `id` e `response`. Per l'autocompletamento del browser si può usare `mediation: 'conditional'`. Un `401` è sempre generico. |
| Sezione «Passkey» nel profilo (con accesso) | Elenco `GET /api/auth/passkeys`; aggiunta con `POST /api/auth/passkey/register/options`, `navigator.credentials.create({ publicKey })`, `POST /api/auth/passkey/register/verify` (con `name`); rinomina `PATCH /api/auth/passkeys/<id>` con `{"name"}`; rimozione `DELETE /api/auth/passkeys/<id>`. |

Dettagli da rispettare:

- Gli studenti non hanno passkey: non mostrare la sezione.
- Controllare `window.PublicKeyCredential` prima di mostrare i pulsanti.
- Il sito deve essere servito dall'origine configurata (`FRONTEND_URL`): in sviluppo `dev.formandopercorsi.com`, in produzione `formandopercorsi.com`. Su `localhost` la passkey non si crea a meno che il backend locale sia configurato con quell'identificativo (`PASSKEY_RP_ID=localhost`).
- Se `PASSKEY_ENABLED=0` le chiamate di registrazione e accesso rispondono `404`: nascondere i pulsanti.

## 3. Prenotazione assistita

Guida: [Prenotazione assistita](/guides/prenotazione-assistita).

### Pagine pubbliche (senza accesso, il `token` è la credenziale)

| Pagina | Cosa fa |
| --- | --- |
| `/booking/confirm?token=…` | `GET /api/assisted-booking?token=` mostra lezione, importi, scadenza (`expires_at`), `is_held`, `account_to_complete`, `email_verified`. Se `account_to_complete`: modulo per `POST /api/assisted-booking/complete-account` (password, codice fiscale, indirizzo di fatturazione, accettazione delle condizioni). Poi `POST /api/assisted-booking/pay` (codice promozionale e flessibilità facoltativi) e redirect all'indirizzo di checkout restituito. Dopo la scadenza mostrare che la lezione è persa ma l'account è ancora completabile. |
| `/email/verify?token=…` | Chiama `POST /api/auth/verify-email` con il `token`. `400` se sconosciuto o già usato. |

Il banner per le famiglie con email da verificare: l'accesso funziona ma `POST /api/lesson/single` e `/api/lesson/training` rispondono `403`. Mostrare un invito a verificare e un pulsante che chiama `POST /api/auth/resend-verification` (con accesso; risponde `email_sent`).

### Interfaccia per amministrazione e scuole esterne

| Schermata | Chiamata |
| --- | --- |
| Ricerca di una famiglia registrata | `GET /api/assisted-bookings/family?email=` oppure `?id=` |
| Ricerca delle disponibilità degli insegnanti | `POST /api/assisted-bookings/availabilities` |
| Creazione e blocco della lezione | `POST /api/assisted-bookings` (famiglia nuova con i dati minimi, oppure `student_id`). La risposta contiene il collegamento anche se l'email è partita (`email_sent`): mostrarlo con «copia». |
| Elenco, annullamento, nuovo invio | `GET /api/assisted-bookings`, `DELETE /api/assisted-bookings/<id>`, `POST /api/assisted-bookings/<id>/resend` |

Una scuola vede solo le proprie prenotazioni, l'amministrazione tutte. Gli stati sono `pending`, `paid`, `expired`, `cancelled`.

## 4. Registrazione senza password

Guida: [Autenticazione](/guides/autenticazione#registrazione-senza-password).

| Cosa costruire | Come |
| --- | --- |
| Moduli di registrazione di famiglie e insegnanti | Il campo password diventa facoltativo (o sparisce): `POST /api/auth/signup/family` e `/teacher` funzionano con la sola email. Se la password c'è, vale la stessa regola di prima. |
| Pagina di conferma `/register/confirm` | Dopo `POST /api/auth/family-confirm`, se la risposta contiene `token` l'account non ha password e la sessione è già aperta: proseguire come dopo un accesso. Altrimenti (`{"status": "ok"}`) portare alla pagina di accesso. |
| Dopo la registrazione di un insegnante | Nessuna sessione aperta: mostrare «Accedi con un collegamento» (sezione 1). |
| «Imposta una password» nel profilo | Per l'account senza password scelta: `POST /api/auth/set-password` con `new_password`. Se risponde `403` l'account ne ha già una: mostrare «Cambia password» (`update-password`). |

Il backend non espone ancora un campo che dica se l'account ha una password generata: finché manca, il frontend prova `set-password` e ripiega su `update-password` se risponde `403`.

## Configurazione degli ambienti

Nessuna variabile nuova per il frontend. Il backend usa `FRONTEND_URL` per comporre i collegamenti (`/booking/confirm`, `/email/verify`, `/login/magic`) e per l'origine ammessa delle passkey. Le variabili `PASSKEY_RP_ID`, `PASSKEY_RP_NAME` e `PASSKEY_ENABLED` sono nelle definizioni dei task del backend.
