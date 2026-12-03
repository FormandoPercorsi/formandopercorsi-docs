---
title: Calendario e lezioni online
---

# Calendario e lezioni online

Le lezioni prenotate sulla piattaforma possono comparire nel calendario Google dell'insegnante, le lezioni online possono ricevere automaticamente un collegamento Google Meet e gli impegni personali dell'insegnante possono rendere non prenotabili le relative ore. Le tre funzioni sono opzioni indipendenti di [**un solo collegamento Google**](#collegamento-google). Le operazioni sono nella sezione Teacher Google della [API Reference](/api/formando-percorsi-api) e in [Lesson](/api/lesson) (collegamento di una singola lezione).

## Modello

L'integrazione è **interamente da server a server**: nessun client accede ai calendari. Condivisione e Meet non richiedono permessi sull'account dell'insegnante; il consenso chiede permessi di **sola lettura** che servono unicamente agli [impegni personali](#impegni-personali-dellinsegnante).

```
Account di servizio della piattaforma
   │  possiede
   ▼
Calendario «della piattaforma» dedicato all'insegnante  ◄── eventi creati, aggiornati, rimossi
   │  condiviso in lettura (se l'insegnante lo attiva)       a ogni variazione della lezione
   ▼
Account Google dell'insegnante
```

- **Ogni insegnante ha un calendario dedicato**, creato in coda dei lavori al momento della registrazione e di proprietà della piattaforma. Gli eventi delle lezioni vengono scritti lì, che l'insegnante abbia o meno collegato un account Google.
- **La condivisione** rende quel calendario visibile nell'account Google dell'insegnante, che vede le proprie lezioni accanto agli altri impegni senza dover consultare la piattaforma. Disattivarla revoca la condivisione; il calendario continua a essere aggiornato.
- **I calendari degli insegnanti sono nascosti** dall'elenco dell'account di servizio, che ne possiede molti.

Gli eventi riportano materia, nome dello studente e orario, nel fuso `Europe/Rome`, e hanno come partecipanti l'insegnante e lo studente quando hanno un indirizzo email.

## Collegamento Google

Ogni utente ha **un solo account Google**, usato per tutte le funzioni e, volendo, anche per [accedere alla piattaforma](/guides/autenticazione#accesso-tramite-google). L'insegnante dà un unico consenso sulle pagine di Google (identità ed email, più elenco dei calendari ed eventi in sola lettura) e poi sceglie le opzioni:

| Opzione | Effetto | Requisiti |
| --- | --- | --- |
| **Calendario delle lezioni** | Condivide il calendario delle lezioni con l'account collegato e invia un'email di conferma. | Account collegato e calendario dell'insegnante già creato (avviene in background alla registrazione). |
| **Collegamenti Meet** | Ogni nuova lezione **online** riceve un collegamento Google Meet. | Account collegato. |
| **Impegni personali** | Gli eventi dei calendari selezionati non sono prenotabili; è attiva quando la selezione non è vuota. | Permessi sui calendari concessi. |

- **Permessi sui calendari non spuntati**: l'account viene collegato comunque, le prime due opzioni funzionano e `needs_consent` resta vero.
- **Cambio di account**: un nuovo consenso con un altro account sostituisce il precedente e la condivisione del calendario lo segue. Se il nuovo consenso non include i permessi sui calendari, gli impegni del vecchio account smettono di bloccare.
- **Collegamenti precedenti all'unificazione**: continuano a funzionare. Hanno `needs_consent` vero finché l'insegnante non ripete il consenso; chi aveva collegato il calendario personale con un account diverso continua a vederlo importato fino ad allora.
- **Insegnante [gestito da una scuola](/guides/scuole-esterne)**: vale l'account della scuola, se collegato; un consenso con un account diverso è rifiutato. Lo scollegamento dal profilo insegnante lascia intatto il collegamento della scuola.
- Un account Google non può essere collegato a due utenti.

### Operazioni API

Riservate all'insegnante attivo (`403` agli altri).

| Operazione | Richiesta | Risposta | Errori |
| --- | --- | --- | --- |
| `GET /api/teacher/google` | — | `google`: `connected`, `email`, `needs_consent`, `lessons_calendar`, `meet_link`, `personal_calendar` (`state`: `not_connected`, `active`, `broken`; `available`; `selected_calendar_ids`; `last_synced_at`) | — |
| `POST /api/teacher/google/authorization-url` | — | `url` della pagina di consenso | `500` se il consenso non è configurato nell'ambiente |
| `POST /api/teacher/google/connect` | `code`, `state` | `google` | `400`: richiesta non valida o scaduta (15 minuti, legata all'insegnante), accesso rifiutato, account diverso da quello della scuola; `409`: account di un altro utente |
| `PUT /api/teacher/google/options` | `lessons_calendar` e/o `meet_link` (booleani; quello omesso non cambia) | `google` | `400` senza account collegato o senza opzioni; `500` se il calendario non è ancora pronto o Google rifiuta la condivisione |
| `GET /api/teacher/google/calendars` | — | `calendars`: `id`, `name`, `primary`, `selected` | `400` se non collegato o da ricollegare |
| `PUT /api/teacher/google/calendars` | `calendar_ids`, elenco completo (vuoto = non blocca nulla) | `personal_calendar` | `400` se non collegato o con un calendario sconosciuto |
| `DELETE /api/teacher/google` | — | `status: ok`, anche se non era collegato | — |

`DELETE` spegne tutto: revoca condivisione e consenso, disattiva Meet, libera il tempo bloccato da oggi in poi e scollega l'account. Per fermare solo gli impegni personali basta non selezionare alcun calendario.

`POST` e `DELETE /api/auth/google/link`, `POST /api/auth/google/calendar-sync` e `POST /api/auth/google/meet-link` sono **deprecate**: restano finché l'applicazione web non passa alle operazioni sopra. `DELETE /api/auth/google/link` ha lo stesso effetto di `DELETE /api/teacher/google`. Le operazioni `/api/teacher/personal-calendar` sono state **rimosse**.

## Sincronizzazione degli eventi

Ogni operazione che crea, modifica o cancella una lezione accoda un lavoro di sincronizzazione del relativo evento; le operazioni sono quindi **asincrone**, e un evento può comparire o aggiornarsi con qualche istante di ritardo rispetto alla lezione. Il lavoro è idempotente — un evento già creato non viene duplicato — e se l'evento da aggiornare non esiste più su Google ne crea uno nuovo. Gli errori temporanei dei servizi Google vengono ritentati dalla coda; gli altri sono registrati nei log con categoria `google_calendar` e non interrompono mai l'operazione sulla lezione, che resta valida indipendentemente dal calendario.

Per allineare a posteriori calendari e lezioni esistono due comandi, descritti in [Attività pianificate e comandi console](/guides/attivita-pianificate#recuperi-una-tantum): uno crea i calendari mancanti e risincronizza le lezioni recenti e future, l'altro nasconde i calendari creati prima che venissero nascosti automaticamente.

## Impegni personali dell'insegnante

:::note Disponibilità
La funzione richiede il rilascio del backend, la sua [configurazione per ambiente](/guides/ambienti#collegamento-google-e-calendario-personale-degli-insegnanti), le pagine dell'applicazione web e, per la produzione, la verifica dell'app da parte di Google. La specifica è nel repository del backend, in `docs/confluence/calendar-busy-sync.md`.
:::

L'insegnante può, **facoltativamente**, far leggere alla piattaforma il proprio calendario Google personale: gli impegni privati impediscono di prenotare quelle ore, senza che debba toglierle a mano dalle disponibilità.

### Consenso e scelta dei calendari

Usa il [collegamento Google](#collegamento-google): servono entrambi i permessi sui calendari. Il calendario delle lezioni non è selezionabile. Dopo il primo consenso **nessun calendario è selezionato**: finché l'insegnante non sceglie, non si blocca nulla.

### Che cosa non cambia

Il calendario delle lezioni resta **di proprietà della piattaforma**, condiviso in sola lettura: le lezioni si spostano e si cancellano solo dalla piattaforma. Google non consente di cedere all'insegnante un calendario impedendogli di modificarlo, né di trasferirne la proprietà fuori dall'organizzazione.

### Quali eventi contano

| Regola | Dettaglio |
| --- | --- |
| Calendari letti | Solo quelli che l'insegnante seleziona. |
| Eventi che bloccano | Quelli segnati **Occupato** e non rifiutati; gli eventi «Libero» sono ignorati. Gli eventi delle lezioni della piattaforma non contano come impegni. |
| Orizzonte | Fino al termine dell'ultima disponibilità pubblicata. |
| Arrotondamento | Al quarto d'ora che contiene l'impegno: 16:05–16:50 occupa 16:00–17:00. |
| Spostamenti | Nessun margine attorno all'impegno, salvo che la piattaforma sia configurata per riservare il tempo di spostamento prima e dopo, per le sole lezioni domiciliari. |
| Dati conservati | Solo inizio, fine e identificativi di calendario ed evento: mai titolo, descrizione o partecipanti. |

### Effetto sulle prenotazioni

Il tempo occupato **sparisce dagli slot prenotabili**: ricerca, prenotazione, percorsi e modifiche non lo offrono. Un impegno settimanale impedisce quindi un percorso periodico a quell'ora.

Un impegno non è una lezione: **non crea né interrompe la consecutività**. Su una disponibilità 14:00–19:00 limitata alle lezioni consecutive, con una lezione 14:00–15:00 e un impegno 16:00–17:00, si può iniziare alle **15:00** (accanto alla lezione) o alle **17:00** (l'impegno è trasparente), non alle 17:30. Se nella disponibilità non ci sono lezioni, tutto il tempo libero resta prenotabile.

### Quando viene riletto

| Momento | Dettaglio |
| --- | --- |
| Collegamento e scelta dei calendari | Importazione immediata. |
| Modifica di un evento su Google | Google avvisa la piattaforma, che accoda un'importazione. Solo negli ambienti raggiungibili in HTTPS, e non per tutti i calendari. |
| Ogni 15 minuti | Importazione periodica, che copre ciò che gli avvisi non segnalano. |
| Nuove disponibilità | Importazione accodata, perché l'orizzonte si è allungato. |
| Prima di una prenotazione o modifica | Rilettura rapida del calendario dell'insegnante, se non letto nell'ultimo minuto. Un errore di Google non fa fallire la prenotazione. |

### Conflitti e interruzioni

- Un impegno inserito sopra una **lezione già prenotata**, o durante un pagamento in corso, non cancella né sposta nulla: l'insegnante riceve **un'email**, una sola volta per lezione e impegno, e decide dalla piattaforma. La famiglia non è avvisata.
- Se il collegamento **si interrompe** (permesso revocato, errori persistenti), gli impegni già importati continuano a bloccare e l'insegnante riceve un'email che lo invita a ricollegarlo.
- Se l'insegnante **scollega** volontariamente Google, o deseleziona tutti i calendari, il tempo torna subito prenotabile.
- Fra l'inserimento dell'evento su Google e la sua importazione c'è una finestra in cui l'ora è ancora prenotabile.

### Nelle statistiche

Il tempo libero coperto da impegni personali conta come **non offerto**, nelle [statistiche](/guides/statistiche#disponibilità) e nell'[ordinamento della ricerca](/guides/ranking-insegnanti): esce sia dalle ore dichiarate sia da quelle libere, quindi le ore prenotate non cambiano. Il tempo di una lezione già prenotata resta offerto e prenotato anche se un impegno vi si sovrappone.

Il collegamento e la scelta dei calendari passano dalle [operazioni del collegamento Google](#operazioni-api); il ricevitore degli avvisi di Google non è rivolto ai client. Gli orari sono locali (Europa/Roma).

### Agenda: tempo non prenotabile dell'insegnante

`GET /api/teacher/busy-periods` (riservato all'insegnante attivo, funziona anche senza collegamento a Google) restituisce il tempo in cui l'insegnante non può essere prenotato, per mostrarlo come occupato in agenda.

| Richiesta | Risposta | Errori |
| --- | --- | --- |
| `from`, `to` (`AAAA-MM-GG`, estremi inclusi, al massimo 92 giorni) | `busy_periods`: `start_date_time`, `end_date_time`, `source`, `reservation_id`, in ordine di inizio, passati compresi; più periodi possono sovrapporsi | `400` per un intervallo non valido |

`source` distingue l'origine: `google` per un impegno del calendario personale, `reservation` per un orario [tenuto da parte per il rinnovo di un percorso periodico](/guides/percorsi-formativi#riserva-degli-orari-e-rinnovo) (con `reservation_id`; nullo per `google`). L'agenda può etichettare questi ultimi come «riservato per rinnovo percorso». I titoli degli eventi non sono mai restituiti.

## Collegamenti alle lezioni online

Una lezione online può avere un collegamento alla stanza virtuale, mostrato a famiglia e insegnante nel dettaglio della lezione e incluso nell'email di promemoria. Il collegamento ha due origini:

- **Automatica**, quando l'insegnante ha attivato i collegamenti Meet: la stanza viene creata insieme all'evento e configurata con accesso aperto, così che lo studente entri senza attendere l'ammissione. Se l'apertura non riesce la stanza resta con la sala d'attesa predefinita di Meet.
- **Manuale**, quando l'insegnante inserisce un collegamento a sua scelta, anche di un servizio diverso da Meet, dal dettaglio della lezione.

Un collegamento inserito a mano **non viene mai sovrascritto** da quello generato automaticamente. Il collegamento Meet viene generato alla creazione dell'evento: attivare la funzione non lo aggiunge alle lezioni già sincronizzate.

## Promemoria

Circa venticinque minuti prima dell'inizio, una lezione pagata genera un promemoria via email alla famiglia e — se lo studente ha un proprio indirizzo e ha dato il consenso — allo studente, con il collegamento quando presente. È previsto anche il promemoria via WhatsApp alla famiglia che vi abbia acconsentito, attraverso un modello di messaggio approvato; il canale è però disattivato in entrambi gli ambienti (si veda [Ambienti di sviluppo e produzione](/guides/ambienti#posta-elettronica-e-whatsapp)). La cadenza dell'invio è descritta in [Attività pianificate e comandi console](/guides/attivita-pianificate).
