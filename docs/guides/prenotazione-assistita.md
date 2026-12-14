---
title: Prenotazione assistita
---

# Prenotazione assistita

Un amministratore o una scuola esterna può **prenotare una lezione per conto di una famiglia**: sceglie insegnante e orario fra le disponibilità reali, inserisce i dati minimi, e la famiglia riceve un collegamento con cui completa l'account, conferma e paga. Finché la famiglia non paga la lezione resta **trattenuta**: lo slot è occupato e l'insegnante non viene avvisato.

Vale per una **singola lezione** (non per i percorsi formativi). Qualunque scuola esterna può prenotare in qualunque città, senza limiti di competenza.

I contratti degli endpoint sono nella sezione *Assisted booking* della [API Reference](/api/formando-percorsi-api); la sezione compare man mano che la nuova versione raggiunge ciascun ambiente.

## Chi fa che cosa

| Chi | Operazione | Percorso |
| --- | --- | --- |
| Amministrazione, scuola | Cerca una famiglia già registrata | `GET /api/assisted-bookings/family?email=` oppure `?id=` |
| Amministrazione, scuola | Cerca le disponibilità degli insegnanti | `POST /api/assisted-bookings/availabilities` |
| Amministrazione, scuola | Prenota e trattiene la lezione | `POST /api/assisted-bookings` |
| Amministrazione, scuola | Elenca, annulla, rinvia il collegamento | `GET /api/assisted-bookings`, `DELETE /api/assisted-bookings/<id>`, `POST /api/assisted-bookings/<id>/resend` |
| Famiglia (senza accesso, con `token`) | Legge lo stato | `GET /api/assisted-booking?token=` |
| Famiglia | Completa l'account | `POST /api/assisted-booking/complete-account` |
| Famiglia | Conferma e paga | `POST /api/assisted-booking/pay` |

Una scuola vede e gestisce **solo le proprie** prenotazioni; l'amministrazione tutte. Per una famiglia già registrata la ricerca restituisce soltanto città di fatturazione, identificativi e nomi di battesimo degli studenti, nessun recapito: la scuola trova la famiglia per email esatta o per identificativo.

## Creare la prenotazione

`POST /api/assisted-bookings` accetta due forme:

- **Famiglia nuova**: nome e cognome del genitore, email, telefono, nome e cognome dello studente, scuola e classe, città di fatturazione e, per le lezioni a domicilio, l'indirizzo. Un'email già registrata è rifiutata: si prenota per la famiglia esistente.
- **Famiglia registrata**: `student_id` al posto dei dati anagrafici.

In entrambi i casi servono `subject_id`, `teacher_id`, `start_date_time`, `location` e `size`, che devono coincidere con uno slot offerto dalla ricerca. La famiglia riceve l'email con il collegamento, che è **restituito anche a chi prenota** per poterlo inviare in altro modo (`email_sent` dice se la mail è partita).

Il termine per confermare e pagare è il minore fra 24 ore da adesso e 2 ore prima dell'inizio della lezione (configurabile nei parametri del backend). Scaduto il termine il cron `lessons/check-expired-lessons` libera la lezione; l'account resta comunque completabile, ma la lezione è persa.

## Il percorso della famiglia

Il collegamento porta alla pagina `/booking/confirm?token=…` del frontend, che usa il `token` in tutte e tre le chiamate (nessun accesso richiesto: il token è la credenziale).

1. `GET /api/assisted-booking` restituisce lezione, importi, termine (`expires_at`), `is_held`, e due indicatori: `account_to_complete` (l'account è stato creato dalla prenotazione e va completato) ed `email_verified`.
2. Se `account_to_complete`, `POST /api/assisted-booking/complete-account`: password, codice fiscale, indirizzo di fatturazione e accettazione delle condizioni contrattuali. Il codice fiscale è controllato anche nella cifra di controllo.
3. `POST /api/assisted-booking/pay` con `token` e, facoltativi, codice promozionale e flessibilità: il credito si applica da solo. La risposta contiene l'indirizzo del checkout. Il primo pagamento **congela** l'ordine; le chiamate successive riaprono solo il pagamento.

Dopo il pagamento la prenotazione diventa `paid` e l'insegnante è avvisato come per una prenotazione normale.

## La verifica dell'email è un canale separato

Completare l'account non dimostra che l'indirizzo sia della famiglia, perché il collegamento di prenotazione lo conosce anche chi ha prenotato. Per questo una famiglia creata dalla prenotazione riceve una **seconda email**, con un collegamento diverso, e finché non lo usa:

- può accedere, completare l'account e pagare **la prima lezione**;
- non può prenotarne altre (`POST /api/lesson/single` e `/api/lesson/training` rispondono `403`) né farsi trattenere una seconda lezione dallo staff.

La verifica è una funzione generale dell'account, non del solo flusso assistito: vedere [Autenticazione](/guides/autenticazione#verifica-dellindirizzo-email).

## Stati della prenotazione

| Stato | Significato |
| --- | --- |
| `pending` | Trattenuta, in attesa che la famiglia confermi e paghi. |
| `paid` | Pagata: la lezione è prenotata. |
| `expired` | Termine superato: lezione liberata. |
| `cancelled` | Annullata da chi l'ha creata o dall'amministrazione. |
