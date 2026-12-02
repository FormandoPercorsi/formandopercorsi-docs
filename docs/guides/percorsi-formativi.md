---
title: Percorsi formativi
---

# Percorsi formativi

Un percorso formativo è un insieme di lezioni prenotate in un'unica operazione a condizioni economiche più favorevoli rispetto alle lezioni singole: un monte ore che può essere distribuito liberamente nel calendario oppure organizzato come appuntamento settimanale ricorrente.

I pacchetti disponibili — monte ore, eventuale periodicità, prezzo — sono configurati dall'amministrazione e possono essere recuperati dal client insieme alle altre opzioni di prenotazione. Gli endpoint coinvolti sono documentati nelle sezioni [Lesson](/api/lesson) e [Availability](/api/availability) della API Reference.

## Sequenza di prenotazione

La prenotazione di un percorso segue le stesse fasi di una lezione singola, con due differenze: la selezione riguarda più lezioni contemporaneamente, e nel caso periodico la ricerca deve considerare la ripetizione dello stesso slot per più settimane.

### 1. Definizione della richiesta

Il client raccoglie le opzioni disponibili per la famiglia autenticata: studenti, materie compatibili con la scuola e l'anno di corso dello studente, durate ammesse, modalità di erogazione ed eventuali insegnanti preferiti. Le relative operazioni sono raggruppate sotto [Lesson](/api/lesson), [Family Students](/api/family-students), [Family Student Subjects](/api/family-student-subjects) e [Family Favourite Teachers](/api/family-favourite-teachers).

Dopo la scelta della materia va acquisito il numero di lezioni settimanali previste, informazione necessaria alle fasi successive.

### 2. Selezione delle lezioni sul calendario

La ricerca degli slot disponibili viene richiamata più volte, una per ciascuna lezione da collocare: a ogni chiamata si aggiungono alla richiesta le lezioni già selezionate, così che il sistema tenga conto degli impegni progressivamente assunti.

Per i percorsi periodici le lezioni scelte sono la **prima lezione di ciascun giorno della settimana**, che si ripete ogni settimana fino a esaurimento del monte ore. I giorni non devono cadere nella stessa settimana: la famiglia può scegliere, per esempio, il lunedì della prima settimana e il giovedì della seconda. Il vincolo «solo lezioni consecutive» dell'insegnante non si applica ai percorsi periodici. La ricerca propone solo le disponibilità che reggono per le settimane consecutive necessarie, in qualunque settimana di calendario. Il numero di settimane si ricava dai parametri del pacchetto:

```
Monte ore del percorso:  12 ore
Durata delle lezioni:    1,5 ore
Lezioni a settimana:     2

settimane consecutive = 12 / (1,5 × 2) = 4
```

La selezione prosegue finché tutte le lezioni non periodiche sono collocate oppure, nel caso periodico, finché è raggiunto il numero di lezioni settimanali previsto: le successive vengono programmate di conseguenza fino a esaurimento del monte ore.

:::note
Richiedere più settimane di calendario in una singola chiamata riduce sensibilmente il numero di richieste necessarie a completare la selezione.
:::

### 3. Scelta dell'insegnante

Individuati gli orari, la ricerca degli insegnanti disponibili viene effettuata indicando **tutte** le lezioni che si intendono prenotare. Per ciascuna lezione richiesta la risposta riporta sia le disponibilità che coincidono esattamente con l'orario desiderato, sia quelle prossime a esso. L'ordine in cui gli insegnanti vengono restituiti è già quello di pertinenza descritto in [Ordinamento dei risultati di ricerca](/guides/ranking-insegnanti).

La struttura della risposta è pensata per essere rielaborata dal client, non presentata così com'è. Si consiglia di mostrare un elenco di insegnanti, segnalando per ciascuno se la disponibilità è esatta o approssimata, e di consentire l'espansione del singolo profilo per consultare l'elenco completo degli orari proposti.

### 4. Conferma e pagamento

La conferma del percorso restituisce il collegamento a una sessione di pagamento, con le stesse modalità previste per la lezione singola. Il seguito del processo — incasso, ripartizione dei compensi e fatturazione — è descritto in [Pagamenti, payout e fatturazione](/guides/pagamenti).

## Differenze rispetto alla lezione singola

| Aspetto | Lezione singola | Percorso formativo |
| --- | --- | --- |
| Selezione | Un solo slot | Più slot, selezionati in sequenza |
| Prezzo | Tariffa ordinaria | Condizioni dedicate al pacchetto |
| Cancellazione | Ammessa entro la finestra prevista | Non ammessa: le lezioni possono essere modificate, non cancellate |

L'asimmetria sulla cancellazione è rilevante per chi realizza un client: una lezione appartenente a un percorso non può essere annullata, ma solo spostata. Le implicazioni sulla copertura assicurativa sono descritte in [Copertura assicurativa](/guides/assicurazione).

## Riserva degli orari e rinnovo

Con il pagamento di un percorso periodico gli orari scelti restano **riservati all'insegnante per la famiglia** anche dopo l'ultima lezione, ogni settimana fino al limite di prenotazione (89 giorni, o meno se il [limite di prenotazione](/guides/disponibilita#quanto-in-anticipo-si-può-prenotare) è più vicino). Per le altre famiglie quegli orari non risultano disponibili, né nella ricerca né alla prenotazione.

| Momento | Che cosa succede |
| --- | --- |
| Pagamento del percorso | Gli orari vengono riservati. La riserva scade alla fine dell'ultima lezione. |
| Qualche giorno prima della scadenza | La famiglia riceve una notifica (`training_renewal_invitation`) e un'email (solo con il consenso alle comunicazioni via email) che la invitano a rinnovare. |
| Rinnovo prenotato | Il rinnovo è un **nuovo ordine** dello stesso percorso, con lo stesso insegnante e per lo stesso studente. Prenotandolo la riserva viene consumata e gli orari tornano a essere prenotabili dal nuovo ordine; vale anche se scelti in giorni o orari diversi. |
| Pagamento del rinnovo scaduto | Se la riserva è ancora valida, gli orari vengono riservati di nuovo. |
| Fine dell'ultima lezione senza rinnovo pagato | Gli orari sono liberati e tutti possono prenotarli. |

Gli orari riservati compaiono all'insegnante nell'[agenda](/guides/calendario-lezioni-online#agenda-tempo-non-prenotabile-dellinsegnante) con `source` uguale a `reservation`. Il rilascio e l'invito sono eseguiti dall'attività pianificata `training-reservation/run` (si veda [Attività pianificate e comandi console](/guides/attivita-pianificate)).

## Limite di prenotazione

Se è in vigore un [limite di prenotazione](/guides/disponibilita#quanto-in-anticipo-si-può-prenotare), un percorso le cui lezioni (anche quelle generate settimana dopo settimana) cadano oltre l'ultimo giorno prenotabile viene rifiutato per intero: la ricerca non offre percorsi che non possono essere completati entro il limite.

## Invito al rinnovo

Quando sta per iniziare l'**ultima lezione** di un percorso, insieme al promemoria della lezione il genitore riceve un'email che lo invita a prenotare un nuovo percorso. È un invito e non una comunicazione sulla lezione, quindi è inviato solo a chi ha dato il consenso alle comunicazioni via email. Viaggia sulla stessa finestra del promemoria (si veda [Attività pianificate e comandi console](/guides/attivita-pianificate)), che scatta una sola volta per lezione, e non ha bisogno di un proprio contrassegno di invio.

Due regole stabiliscono quale sia l'ultima lezione:

- **un percorso comprende tutti gli ordini nati dallo stesso pagamento**: un cambio di insegnante sposta la lezione su un ordine separato, che resta parte del percorso;
- una lezione è l'ultima solo se non resta in essere **nessuna lezione successiva**, né del percorso né dello **stesso studente nella stessa materia** — pagata, in attesa di una modifica, gratuita, da pagare in seguito, o cancellata dall'insegnante senza che la famiglia abbia ancora scelto. Una famiglia che ha già prenotato come proseguire non riceve l'invito.

Il percorso non è considerato concluso in base alle lezioni effettivamente svolte: la decisione è presa al promemoria dell'ultima lezione ancora in calendario.

:::note
Gli indicatori di prenotabilità agli estremi e il contatore delle settimane consecutive descritti in [Disponibilità](/guides/disponibilita) non risultano attualmente utilizzati dall'applicazione web. È opportuno verificare lo stato di adozione della prenotazione periodica prima di considerarla pienamente operativa.
:::
