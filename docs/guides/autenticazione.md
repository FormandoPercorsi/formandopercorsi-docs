---
title: Autenticazione
---

# Autenticazione

L'accesso all'API è regolato da un token JWT di breve durata, accompagnato da un refresh token di durata più lunga conservato in un cookie `HttpOnly`. Le credenziali vengono trasmesse una sola volta, all'accesso; da quel momento il client rinnova il token in autonomia finché il refresh token resta valido.

Il contratto completo degli endpoint è nella sezione [Auth](/api/auth) della API Reference.

## Operazioni disponibili

| Operazione | Metodo e percorso | Descrizione |
| --- | --- | --- |
| Accesso | `POST /api/auth/signin` | Autenticazione con email, password e categoria utente (`family`, `teacher`, `admin`, `external_school`). |
| Cambio di profilo | `POST /api/auth/switch-profile` | Passa a un altro profilo raggiungibile con le stesse credenziali, senza richiedere di nuovo la password. |
| Rinnovo | `POST /api/auth/refresh-token` | Emette un nuovo token JWT a partire dal refresh token. |
| Uscita | `DELETE /api/auth/refresh-token` | Invalida il refresh token lato server. |
| Opzioni per creare una passkey | `POST /api/auth/passkey/register/options` | Con accesso: argomenti per `navigator.credentials.create()`. |
| Salvataggio della passkey | `POST /api/auth/passkey/register/verify` | Con accesso: riceve `name` (facoltativo) e `response` della creazione. |
| Opzioni di accesso con passkey | `POST /api/auth/passkey/login/options` | Senza accesso: argomenti per `navigator.credentials.get()`. |
| Accesso con passkey | `POST /api/auth/passkey/login/verify` | Senza accesso: riceve `category`, `id` e `response`; apre la sessione come `signin`. |
| Elenco, rinomina, rimozione | `GET /api/auth/passkeys`, `PATCH`/`DELETE /api/auth/passkeys/<id>` | Con accesso: le passkey dell'account. |
| Prima password | `POST /api/auth/set-password` | Con accesso: riceve `new_password`. Solo per un account registrato senza password; `403` se ne ha già una (si usa `update-password`). |
| Verifica dell'email | `POST /api/auth/verify-email` | Senza accesso: riceve il `token` del collegamento ricevuto per email. `400` se sconosciuto o già usato. |
| Nuovo invio della verifica | `POST /api/auth/resend-verification` | Con accesso: rinvia l'email di verifica. Risponde `email_sent` solo se c'è qualcosa da verificare. |
| Richiesta del collegamento di accesso | `POST /api/auth/magic-link/request` | Senza accesso: riceve `email` e `category` e, se l'indirizzo appartiene a un account attivo, invia il collegamento. Risponde sempre `200`. |
| Accesso con il collegamento | `POST /api/auth/magic-link/signin` | Senza accesso: riceve il `token` del collegamento e apre la sessione come `signin`. `401` se sconosciuto, già usato o scaduto. |

:::note
L'uscita non dispone di un percorso dedicato: è una `DELETE` sullo stesso percorso usato per il rinnovo.
:::

## Durate e conservazione

- Il token JWT ha validità di **10 minuti**.
- Il refresh token ha validità di **30 giorni**.
- Il refresh token è conservato in un cookie `HttpOnly` limitato al percorso `/api/auth/refresh-token`, e non è quindi accessibile al codice JavaScript del client.

## Sequenza di accesso

1. `POST /api/auth/signin` con `email`, `password` e `category`. La risposta contiene il token JWT, il refresh token, la categoria e i dati dell'utente.
2. Ogni richiesta successiva riporta l'intestazione `Authorization: Bearer <token>`.
3. Alla scadenza del token, `POST /api/auth/refresh-token` restituisce un nuovo JWT.
4. `DELETE /api/auth/refresh-token` chiude la sessione.

```javascript
async function signin(email, password, category) {
  const response = await fetch('/api/auth/signin', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({email, password, category}),
  });
  return response.json(); // { token, refreshtoken, category, user }
}

async function refresh(refreshtoken) {
  const response = await fetch('/api/auth/refresh-token', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({refreshtoken}),
  });
  return (await response.json()).token;
}
```

## Verifica dell'indirizzo email

Un account può avere l'indirizzo **da verificare**: succede alle famiglie create da una [prenotazione assistita](/guides/prenotazione-assistita), perché il collegamento di prenotazione non prova che la casella sia della famiglia. Finché è da verificare l'utente può accedere, ma non può prenotare altre lezioni (`403`).

Ogni altro token che viaggia solo per email dimostra l'indirizzo e lo segna come verificato: conferma dell'account, reimpostazione della password, accesso con Google. Le famiglie che si registrano da sole non hanno quindi mai nulla da verificare. Il collegamento della mail porta alla pagina `/email/verify?token=…` del frontend, che chiama `verify-email`.

## Registrazione senza password

`POST /api/auth/signup/family` e `POST /api/auth/signup/teacher` non richiedono più `password`: se manca, l'account nasce con una password generata che nessuno conosce, e si accede con il [collegamento ricevuto per email](#accesso-con-collegamento-ricevuto-per-email) o con una [passkey](#accesso-con-passkey). Se viene inviata, vale come prima (8-100 caratteri, maiuscola, minuscola, cifra e simbolo).

- **Famiglia:** l'account nasce da confermare, come prima. Il collegamento di conferma (`POST /api/auth/family-confirm` con il `token`) attiva l'account e, se non ha una password, **apre anche la prima sessione**: la risposta è quella di `signin` (token nel corpo, refresh token nel cookie). Per chi ha scelto una password la risposta resta `{"status": "ok"}`.
- **Insegnante:** l'account nasce attivo, come prima, e non apre alcuna sessione: la prima volta si accede con un collegamento ricevuto per email. Il token d'invito non è legato all'indirizzo a cui è stato inviato: l'insegnante può registrarsi con un'altra email.
- **Scegliere una password dopo:** da un account con accesso, `POST /api/auth/set-password` con `new_password`. Funziona **solo finché la password è quella generata**; poi vale `update-password`, che a sua volta rifiuta un account senza password scelta (non ha nulla da dimostrare). La scelta chiude tutte le altre sessioni dell'account.
- Gli account esistenti non sono toccati: chi si è registrato con Google prima di questa modifica sceglie una password con la reimpostazione (`password-reset-request`).

## Accesso con collegamento ricevuto per email

L'utente può accedere senza password: inserisce l'email e la categoria, riceve un collegamento e lo apre.

1. Il frontend chiama `POST /api/auth/magic-link/request` con `email` e `category`. La risposta è sempre `200`, anche se l'indirizzo non esiste o non può accedere: non rivela quali indirizzi sono registrati. `400` solo se `email` non è valido o `category` manca.
2. L'utente riceve un'email con un collegamento alla pagina `/login/magic?token=…` del frontend.
3. La pagina legge il `token` e lo invia con `POST /api/auth/magic-link/signin`. La risposta è quella di `signin`: token JWT nel corpo, refresh token nel cookie HttpOnly, categoria e profili raggiungibili.

Il token viene consumato da una `POST` e non da una `GET`, così uno scanner di posta che apre il collegamento non lo spende.

- Il collegamento vale **15 minuti** e si usa **una sola volta**. Una nuova richiesta sostituisce quello ancora in attesa.
- Sono inviati al massimo 3 collegamenti ogni 15 minuti per account: oltre il limite la richiesta riceve comunque `200`, ma nessuna email parte.
- Ricevono il collegamento solo gli account **attivi**: un account in attesa di completamento (per esempio creato da una prenotazione assistita) non lo riceve.
- La `category` segue le stesse regole di `signin`: con le credenziali di una scuola, `teacher` apre il profilo dell'insegnante collegato. Gli studenti non hanno accesso.
- Aprire il collegamento dimostra anche la proprietà dell'indirizzo: l'email dell'account risulta verificata.

## Accesso con passkey

La passkey è un accesso senza password che usa il lettore biometrico o il PIN del dispositivo (WebAuthn). Il collegamento ricevuto per email resta sempre disponibile come alternativa: rimuovere l'ultima passkey non può quindi bloccare l'account.

**Registrazione** (utente già connesso, per esempio da una pagina di sicurezza del profilo):

1. `POST /api/auth/passkey/register/options` risponde con `publicKey`. I campi binari (`challenge`, `user.id`, `excludeCredentials[].id`) sono in **base64url** e vanno decodificati prima di chiamare `navigator.credentials.create({ publicKey })`.
2. Il risultato va inviato a `POST /api/auth/passkey/register/verify` come `{"name": "iPhone di Anna", "response": {"clientDataJSON": …, "attestationObject": …}}`, con i due campi in base64url. La risposta è la passkey creata. `400` se la verifica fallisce, la sfida è scaduta o ce ne sono già troppe (10 per account).

**Accesso**:

1. `POST /api/auth/passkey/login/options` (nessun dato): risposta `publicKey`, da usare in `navigator.credentials.get({ publicKey })`. Non serve indicare l'utente: il browser propone le passkey che possiede per il sito.
2. `POST /api/auth/passkey/login/verify` con `{"category": "family", "id": …, "response": {"clientDataJSON", "authenticatorData", "signature", "userHandle"}}`, tutto in base64url. La risposta è quella di `signin`. Qualunque problema è un `401` identico, che non dice cosa è andato storto; `400` solo se manca `category`.

Regole:

- La passkey appartiene al **titolare delle credenziali**: l'elenco è lo stesso per tutti i profili raggiungibili con quelle credenziali, e la `category` decide quale profilo si apre. Gli studenti non hanno passkey.
- La sfida vale 5 minuti e si usa una volta sola. L'origine del browser deve essere quella del frontend (`FRONTEND_URL`).
- L'accesso non verifica l'indirizzo email.
- L'identificativo del sito (**RP ID**) è `formandopercorsi.com` in produzione e `dev.formandopercorsi.com` in sviluppo. Una passkey creata su un ambiente non funziona sull'altro, ed è così per costruzione.
- `PASSKEY_ENABLED=0` spegne registrazione e accesso (`404`); elenco e rimozione restano disponibili. Serve solo come interruttore di emergenza.

## Profili con le stesse credenziali

Una stessa email e una stessa password possono aprire **più profili**: il caso è quello di una scuola esterna il cui responsabile insegna egli stesso, descritto in [Scuole esterne](/guides/scuole-esterne#il-gestore-che-insegna). Il comportamento è questo:

- all'accesso la **categoria** richiesta decide quale profilo si apre: con le credenziali della scuola, `external_school` apre la scuola e `teacher` apre l'insegnante da essa gestito. Prima una scuola esterna ricadeva, per la categoria, in quella della famiglia;
- la risposta riporta, accanto alla categoria, `profiles`: l'elenco delle categorie raggiungibili con quelle credenziali, per esempio `["external_school", "teacher"]`;
- `POST /api/auth/switch-profile` con `{"category": "teacher"}` apre una **nuova sessione** (token e refresh token) sull'altro profilo, senza password, e risponde con lo stesso corpo dell'accesso. Risponde `400` se la categoria è già quella in uso, `403` se con quelle credenziali non è raggiungibile alcun profilo attivo di quella categoria. Il cambio è registrato nel registro di audit;
- la password è sempre quella del titolare delle credenziali, qualunque profilo sia aperto: il cambio della password agisce su di essa, e una sessione aperta con credenziali altrui termina con esse;
- il cambio di profilo resta consentito anche quando il profilo corrente deve ancora accettare le condizioni: uscire da un profilo bloccato non può essere impedito. Si veda [Condizioni generali di contratto](/guides/condizioni-contrattuali).

Il client che conosce solo tre categorie deve essere esteso: una scuola esterna che accede riceve ora `external_school`.

## Gestione del rinnovo lato client

La breve durata del token rende necessaria una strategia di rinnovo esplicita. L'implementazione adottata dall'applicazione web combina due meccanismi indipendenti, ed è un riferimento utile per qualunque altro client:

- un **rinnovo reattivo**, che intercetta le risposte `401` e ritenta la richiesta dopo aver ottenuto un nuovo token;
- un **rinnovo preventivo**, che legge la scadenza dichiarata nel token e programma il rinnovo prima che si verifichi, con un controllo aggiuntivo quando l'applicazione torna in primo piano dopo un periodo in secondo piano.

Con entrambi attivi, il rinnovo avviene di norma in anticipo e una risposta `401` diventa un evento eccezionale anziché il meccanismo ordinario.

Due accorgimenti sono necessari perché il meccanismo sia corretto:

- Le richieste che ricevono `401` mentre un rinnovo è già in corso vanno **accodate** e rieseguite al termine, per evitare rinnovi multipli in parallelo.
- Gli endpoint di autenticazione stessi vanno **esclusi** dal ritentativo automatico: un loro `401` va propagato al chiamante, altrimenti si genera un ciclo di richieste.

Il fallimento di un rinnovo, dovuto a refresh token scaduto o non valido, va trattato come chiusura definitiva della sessione: azzeramento dello stato locale e ritorno alla schermata di accesso.

:::caution Conservazione dei dati di sessione lato client
La categoria utente restituita all'accesso può essere conservata dal client per determinare cosa mostrare nell'interfaccia, ma **non costituisce un controllo di sicurezza**: qualunque dato conservato nel browser è visibile e modificabile da chi vi ha accesso. L'unico controllo efficace è quello che il server esegue sul token a ogni richiesta. Anche la cifratura di questi valori lato client non muta la sostanza: una chiave distribuita all'interno del bundle pubblico non è un segreto, e l'operazione va considerata offuscamento, non protezione.
:::

## Accesso tramite Google

L'accesso può avvenire anche tramite Google, inviando il token rilasciato da Google insieme alla categoria utente.

:::caution Le condizioni non sono più un flag
L'accettazione delle condizioni non è più riportata nelle risposte di accesso, registrazione e profilo, e `POST /api/auth/accept-terms` è stato rimosso. Per sapere se l'utente debba accettare la versione in vigore, e per registrare l'accettazione, si usano `GET /api/contract/status` e `POST /api/contract/accept`, descritti in [Condizioni generali di contratto](/guides/condizioni-contrattuali). In registrazione l'accettazione si invia insieme ai dati, nel campo `contract_acceptance`.
:::
