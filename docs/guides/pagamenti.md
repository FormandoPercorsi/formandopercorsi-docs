---
title: Pagamenti, payout e fatturazione
---

# Pagamenti, payout e fatturazione

Il pagamento di una lezione riguarda più soggetti: **l'insegnante** che la eroga, **la scuola esterna di competenza** che gestisce gli insegnanti di quella area geografica, quando presente, e **la piattaforma**, che trattiene una quota a fronte del servizio prestato. Questa pagina descrive come l'importo versato dalla famiglia viene incassato, ripartito e documentato fiscalmente.

## Principio di funzionamento

L'aspetto meno intuitivo dell'intero processo, e quello da chiarire per primo, è che **il pagamento della famiglia non viene accreditato sul conto della piattaforma**. L'importo viene incassato direttamente sul conto dell'insegnante o della scuola esterna che gestisce quella lezione. Solo in un momento successivo, con un'elaborazione periodica, il sistema determina quanto spetta a ciascun soggetto, esegue i trasferimenti corrispondenti, emette i documenti fiscali e dispone i bonifici verso i conti bancari.

```
Pagamento della famiglia
        │
        ▼
Incasso sul conto dell'insegnante o della scuola esterna di competenza
        │   l'importo resta qui fino alla liquidazione periodica
        ▼
[liquidazione] Determinazione delle quote spettanti
        │
        ├─► quota della piattaforma: documento fiscale e trasferimento
        ├─► se l'incasso era della scuola esterna: trasferimento della quota all'insegnante
        └─► bonifico bancario verso insegnante e scuola esterna
```

Il soggetto che incassa è definito **provider** dell'ordine, ed è quindi quello che *detiene materialmente* le somme fino alla liquidazione. Di norma è la scuola esterna di competenza per la città della famiglia, se esiste copertura su quel territorio, altrimenti l'insegnante stesso; in due casi, però, l'insegnante incassa in prima persona pur esistendo una scuola di competenza, che conserva la propria quota e la fattura all'insegnante in liquidazione. Chi incassa e chi ha diritto alla quota sono perciò **due informazioni distinte**, registrate separatamente su ogni ordine: si veda [Scuole esterne, provider e incasso](/guides/scuole-esterne), dove è descritto anche il caso in cui è la piattaforma stessa ad avere la competenza su un territorio.

## Composizione del prezzo

Il prezzo di una lezione non è calcolato in percentuale al momento della prenotazione: è un valore configurato dall'amministrazione per ogni combinazione di **durata della lezione**, **città di fatturazione della famiglia** e **regime fiscale dell'insegnante**, con una configurazione di riferimento applicata quando la città o il regime non hanno un listino dedicato.

I listini sono **versionati**: un aggiornamento non riscrive la tariffa esistente, ne crea una nuova versione che entra in vigore a una data stabilita. Fino a quel giorno i preventivi continuano a usare quella precedente, e uno storico permette di ritirare un aggiornamento sia prima che dopo la sua entrata in vigore. Una città senza listino proprio segue quello di riferimento finché non le viene aperto il suo, dopodiché va aggiornata a parte. Il prezzo resta comunque **congelato sull'ordine** al momento della prenotazione: un cambio di listino non tocca nulla di già venduto.

Per ciascuna combinazione sono definiti, come importi assoluti e non come percentuali:

| Componente | Descrizione |
| --- | --- |
| Prezzo | Importo a carico della famiglia. |
| Costi fissi di piattaforma | Quota fissa a copertura di oneri e gestione, indipendente dalla fascia dell'insegnante. |
| Quota variabile di piattaforma | Quota che la piattaforma trattiene, differenziata per fascia di ore insegnate. |
| Quota della scuola esterna | Quota spettante alla scuola di competenza, differenziata per fascia di ore insegnate. |

Le **fasce di ore** (*pricing band*) rappresentano il monte ore mensile effettivamente insegnato dal docente: più ore un insegnante eroga nel mese, più la ripartizione si sposta in suo favore.

Poiché la fascia di un insegnante dipende da tutte le lezioni che svolgerà nel mese, comprese quelle non ancora prenotate, **al momento della prenotazione non è possibile sapere quale ripartizione si applicherà**. Il sistema registra quindi sull'ordine tutte le ripartizioni possibili, una per fascia, e sceglie quella corretta soltanto in fase di liquidazione, quando il monte ore effettivo è noto.

Le fasce sono sempre quattro e i loro confini sono anch'essi **versionati**, per la stessa ragione per cui lo sono i listini, ma con una conseguenza più delicata: la liquidazione mensile riattribuisce la fascia al mese che sta chiudendo, e rieseguirla su un mese già chiuso deve restare un'operazione a vuoto. Se i limiti fossero un solo insieme modificabile, spostarne uno riattribuirebbe anche tutti i mesi già liquidati e sposterebbe denaro fra piattaforma e insegnante alla prima riesecuzione. Le fasce vengono quindi risolte **alla data del mese che si sta liquidando**, e un aggiornamento dei limiti non può avere decorrenza nel passato. La fascia a cui ciascuna lezione è stata effettivamente liquidata resta inoltre registrata sulla lezione stessa, che è l'unica fonte attendibile di quanto è stato davvero pagato.

Poiché i limiti determinano quanto ciascun insegnante percepisce, l'amministrazione dispone di un **prospetto di simulazione** che, mese per mese, mette a confronto tre letture: la distribuzione degli insegnanti ottenuta con i limiti in vigore in quel mese, quella con cui le lezioni sono state realmente liquidate, e quella che si otterrebbe con i limiti proposti. Le prime due possono legittimamente divergere per un insegnante prossimo a un confine, e rendere visibile quella divergenza è precisamente lo scopo di tenerle distinte.

Il prezzo proposto alla famiglia può inoltre essere modificato da un codice promozionale, dal credito eventualmente maturato dalla famiglia — si veda [Crediti e programma referral](/guides/referral-crediti) — e dall'eventuale acquisto della [copertura assicurativa](/guides/assicurazione).

### Come cambiano i listini

Un listino si modifica **solo** con un aggiornamento dei prezzi (pagina «Tariffe» dell'area amministrativa, o `price-change` da console), mai riscrivendo le righe. Oltre ad aggiornare i valori esistenti, un aggiornamento può:

- **aprire un listino proprio** a una città, a uno o più livelli scolastici o a un regime fiscale, copiando la riga più generale in vigore alla decorrenza; non è mai un'operazione neutra, perché la città o il regime si staccano dal listino generale e da lì in poi vanno aggiornati a parte. Una città senza riga propria viene saltata quando si apre un regime, proprio perché quella riga la staccherebbe dal listino generale;
- **chiudere** i prezzi speciali di una città, di un regime, di un livello o di un insegnante: dalla decorrenza tornano a valere quelli più generali, senza cancellare la storia;
- annullare o ritirare un aggiornamento: le righe create si eliminano e le catene si ricompongono. Due versioni della stessa chiave che partono lo stesso giorno sono rifiutate.

Per ogni combinazione, il listino cerca la riga più specifica: prima il regime dell'insegnante, poi la città, infine il livello scolastico dello studente, e ripiega sulla riga generale. Una riga trovata **sostituisce per intero** la riga più generale, non la completa colonna per colonna. Il livello scolastico viene congelato sull'ordine.

### La ripartizione propria di un insegnante

Un insegnante può avere quote **sue**, senza che la famiglia paghi di più o di meno: costi fissi di piattaforma e quote di FPC e della scuola per fascia. La riga dell'insegnante contiene soltanto le quote, **senza prezzo**: il prezzo resta quello che il listino ordinario risolve, così un aggiornamento del listino lo raggiunge da solo e i due non si possono mai disallineare.

- Per le **quote** la riga dell'insegnante prevale su ogni altra dimensione (regime, città, livello); l'insegnante senza riga segue il comportamento ordinario. Per il prezzo si ricade sempre sul listino ordinario: se questo viene tolto, non c'è più nulla su cui prezzare.
- Le quote devono **stare sotto il prezzo**, perché l'insegnante percepisce il residuo. L'aggiornamento è rifiutato se la fascia più pesante (costi fissi più quote di FPC e della scuola) supera il prezzo più basso a cui la riga potrebbe applicarsi, e lo è anche un aggiornamento del listino ordinario che lasci scoperte le quote di un insegnante. Altrimenti l'errore emergerebbe alla liquidazione come bonifico negativo.
- Si programma con la modalità per insegnante, indicando gli insegnanti; città e livelli scolastici restringono la chiave (vuoto = qualsiasi). Si chiude con la chiusura per insegnante. La consultazione dei riferimenti dell'area amministrativa elenca gli insegnanti che hanno già righe proprie.

### Il listino pubblico

`GET /api/price-list` (senza autenticazione, categoria «PriceList») restituisce il prezzo di listino di lezioni e percorsi **per livello scolastico**, pensato per le pagine pubbliche. Con `city_id` legge il listino di quella città. Risolve i prezzi con le stesse catene della prenotazione, con il regime predefinito, senza promozioni né credito e solo con le righe in vigore oggi; per ogni livello indica se il prezzo è proprio del livello o ereditato dalla riga valida per tutti (`generic`). La risposta è memorizzabile per cinque minuti.

### Quota di piattaforma fatturata alla famiglia

Per impostazione la quota fissa di FPC è tolta dal prezzo e fatturata al fornitore. Un'opzione, **spenta finché non si programma una regola**, la porta invece a carico diretto della famiglia come **quota d'uso della piattaforma**:

- la regola è **versionata** come i listini (decorrenza, valida fino alla successiva), generale o per città; si risolve al giorno della prenotazione per la città di fatturazione della famiglia e poi si congela sull'ordine. Una regola non ancora in vigore si ritira (operazioni «Admin - Platform fee» nella API Reference);
- dove è attiva, i costi fissi dell'ordine diventano 0 e l'importo dovuto al fornitore si riduce della stessa somma, che resta registrata sull'ordine (IVA inclusa, mai oltre l'importo). Il fornitore fattura e incassa dunque ciò che gli spetta, senza casi particolari su fatture, note di credito e quota dell'insegnante, e la famiglia paga **importo + quota**. Credito e promozioni riducono soltanto la parte del fornitore;
- nel pagamento la quota è una riga a sé, che arriva alla piattaforma subito, insieme al premio assicurativo, come commissione. Non si applica se il fornitore è FPC né a un ordine gratuito;
- FPC emette **un solo documento per ordine**: con la copertura assicurativa, quota e premio sono due righe della stessa fattura, mentre la nota di credito del premio resta separata;
- uno spostamento a un altro insegnante lascia la lezione fatturata con la quota;
- un **rimborso** sull'incasso del fornitore è addebitato a lui, quindi la quota è restituita con un importo esatto prelevato dal saldo di FPC, mai in proporzione all'intero addebito (trascinerebbe il premio). Con la cancellazione della famiglia si rimborsano lezione e quota, **mai il premio**, ed è emessa la nota di credito della quota; con la cancellazione dell'intero ordine da parte dell'amministrazione il rimborso è importo più quota, più il premio solo se richiesto, con passaggi riprendibili.

Le statistiche finanziarie leggono ancora il prezzo della lezione, che non comprende la quota: gli incassi di FPC da questa voce non compaiono ancora in ricavi e margine.

### Sovrapprezzo per lezioni a domicilio e in sede

Un'altra opzione, **spenta finché non si programma una regola**, aggiunge un sovrapprezzo alle lezioni e ai percorsi formativi **a domicilio** o **in sede**. Senza regola in vigore non cambia nulla.

- La regola è **versionata** come i listini (decorrenza, valida fino alla successiva), per tipo (`home` o `headquarter`) e per città (senza città vale per tutte quelle prive di una regola propria). Un importo 0 la spegne da quel giorno. Si risolve al giorno della prenotazione per la città di fatturazione della famiglia e poi si congela sull'ordine (operazioni «Admin - Location surcharge» nella API Reference).
- L'importo è **per ora** (moltiplicato per le ore dell'ordine: un percorso di n ore paga n volte) oppure **per ordine**, IVA inclusa.
- Il **beneficiario** è scelto dalla regola: l'insegnante, FPC, la scuola di competenza dell'ordine oppure, solo per la sede, la scuola che la gestisce. Senza una scuola da pagare il sovrapprezzo va a FPC, e una scuola che coincide con la scuola propria di FPC è FPC. La scuola che gestisce la sede non deve coincidere con la scuola di competenza: ha un movimento tutto suo nel registro di liquidazione.
- **Mai scontato**: promozioni e credito della famiglia non lo riducono, e una lezione gratuita non lo prevede. Alla prenotazione si aggiunge dopo il credito e prima della quota di piattaforma.
- **Fatturazione `embedded`**: il sovrapprezzo è compreso nell'importo dell'ordine, quindi il fornitore lo fattura e lo incassa; nel pagamento e nel documento compare come riga a sé. Alla prima liquidazione della lezione il sistema lo gira al beneficiario come movimento di passaggio, una sola volta (una riesecuzione mensile non lo ripete). Se cambia l'insegnante, il beneficiario `insegnante` segue la lezione e quello `scuola di competenza` segue la scuola dell'area del nuovo insegnante.
- **Fatturazione `direct`** (solo con beneficiario FPC): FPC lo fattura alla famiglia con un documento proprio, come la quota di piattaforma, e non rientra nell'importo del fornitore. Viaggia insieme alla quota d'uso, quindi pagamento (riga a sé, incassata come commissione), documento (una riga per voce), rimborsi, note di credito e cancellazioni seguono le stesse regole; la liquidazione non lo vede. Se il fornitore è FPC stesso il sovrapprezzo è `embedded`. Lo spostamento di una lezione di un percorso a un altro insegnante porta con sé la sua parte. La fatturazione diretta da parte di una scuola non è ancora prevista.
- **Comunicazione alla famiglia**: il prezzo (`GET /api/lesson/price`, con i nuovi parametri opzionali `location` e `headquarter_id`) e le informazioni del percorso restituiscono `location_surcharges` (`home` e `headquarter`) con importo, modalità, tariffa, ore, beneficiario, fatturazione e una **descrizione in italiano** pronta da mostrare; con una sede scelta compaiono anche `location_surcharge` e il `total`. L'ordine conserva il sovrapprezzo (`location_surcharge`, con l'importo base).

Le statistiche finanziarie leggono il prezzo della lezione, che comprende un sovrapprezzo `embedded`: lo contano come ricavo e margine di FPC.

## Incasso

La sessione di pagamento viene creata sul conto del provider dell'ordine, non su quello della piattaforma. Due comportamenti si discostano da questo schema:

- **Premio assicurativo.** Quando l'ordine comprende una copertura, il premio è impostato come commissione di piattaforma sul pagamento: viene quindi accreditato alla piattaforma **nello stesso istante del pagamento**, senza attendere la liquidazione periodica.
- **Rimborsi.** Un rimborso viene sempre eseguito sul conto su cui era avvenuto l'addebito originario — quello dell'insegnante o della scuola esterna — e mai su quello della piattaforma.

Incassare sul conto del provider presuppone che quel conto **possa** incassare. L'account Stripe di un insegnante nasce senza verifica dell'identità e resta sospeso finché l'insegnante non la completa sulle pagine di Stripe: se l'insegnante è il provider il pagamento della famiglia fallisce, altrimenti si bloccano il trasferimento e il bonifico a suo favore. La procedura è descritta in [Verifica dell'account Stripe](/guides/insegnanti#verifica-dellaccount-stripe).

Le operazioni di prenotazione e pagamento sono raggruppate nella sezione [Lesson](/api/lesson) della API Reference; le fatture emesse e ricevute sono consultabili dagli endpoint di fatturazione, con accesso al documento in formato PDF e XML.

## Liquidazione periodica

L'elaborazione che determina e movimenta gli importi dovuti si basa su un registro dei movimenti, nel quale ogni importo è rappresentato da una coppia di soggetti:

- chi **detiene** materialmente le somme, ossia chi ha ricevuto il pagamento;
- chi ne ha **diritto economico**.

Quando i due coincidono l'importo è già nella disponibilità di chi ne ha diritto e non richiede alcun trasferimento, pur concorrendo al calcolo finale.

```shell
php yii payments/process-monthly-payouts [YYYY-MM]   # mensile, elabora il mese precedente
php yii payments/process-daily-payouts               # giornaliero, elabora gli ordini scaduti
```

### Liquidazione parziale

Per chiudere in anticipo una parte di un mese — ad esempio le sole lezioni di una scuola esterna che smette di essere competente — la liquidazione mensile accetta due opzioni, solo da riga di comando (nessuna superficie HTTP: una richiesta ripetuta pagherebbe due volte):

```shell
php yii payments/preview-monthly-payouts [YYYY-MM] [--currentMonth=1] [--competenceOnly=1]   # sola lettura
php yii payments/process-monthly-payouts [YYYY-MM] [--currentMonth=1] [--competenceOnly=1]
```

- `--competenceOnly=1` liquida solo le lezioni degli ordini che hanno una scuola di competenza. Restringe le lezioni **liquidate**, non le ore su cui si calcola la fascia: la fascia appartiene a tutto il mese dell'insegnante, quindi viene sempre calcolata sulle sue ore complessive, altrimenti scenderebbe di fascia e si pagherebbe il valore sbagliato;
- `--currentMonth=1` ammette il mese in corso (senza indicarlo, il mese in corso è quello di riferimento) e in tal caso liquida solo le lezioni già concluse, che non possono più essere annullate né spostate. Un mese futuro resta rifiutato;
- un'esecuzione parziale **non** matura l'indennizzo delle lezioni gratuite né i compensi assicurativi: sono operazioni idempotenti e restano all'esecuzione che chiude il mese;
- rieseguire dopo la fine del mese la liquidazione completa è previsto: le lezioni già liquidate vengono riattribuite alla fascia definitiva e si registra solo la differenza.

L'anteprima elenca, per insegnante, le ore del mese, la fascia e il numero di lezioni che l'esecuzione liquiderebbe, senza scrivere nulla né registrare un'esecuzione.

L'elaborazione procede in quest'ordine:

1. Per ogni insegnante con lezioni nel periodo, determinazione della fascia di ore raggiunta — con i limiti in vigore nel mese che si sta liquidando, non con quelli odierni — e scomposizione di ciascuna lezione nelle tre quote spettanti a insegnante, scuola esterna e piattaforma.
2. Applicazione dell'imposta di bollo a carico delle scuole esterne, quando dovuta in base al regime fiscale dell'insegnante. L'onere resta sempre in capo alla scuola che ha incassato, mai all'insegnante.
3. Applicazione delle compensazioni assicurative, che rettificano gli importi già registrati. Avviene necessariamente prima del consolidamento, perché modifica le posizioni; si veda [Copertura assicurativa](/guides/assicurazione).
4. Applicazione della ritenuta d'acconto, quando prevista, sulle posizioni in cui un sostituto d'imposta deve un compenso a un insegnante in regime occasionale, e dell'eventuale sconto derivante dal [credito dell'insegnante](/guides/crediti-insegnanti) sui documenti che gli vengono emessi.
5. Consolidamento delle posizioni per soggetto avente diritto.
6. Per ogni soggetto che deve un importo alla piattaforma: emissione del documento fiscale e trasferimento della somma.
7. Per ogni insegnante avente diritto: se l'incasso era stato effettuato da una scuola esterna, emissione del documento e trasferimento dalla scuola all'insegnante; quindi un unico bonifico bancario per il totale spettante.
8. Bonifico bancario verso ciascuna scuola esterna per l'importo di sua competenza.

Le lezioni che cambiano fascia dopo essere già state elaborate vengono ricalcolate registrando **la sola differenza**: nessun importo già trasferito viene duplicato.

**Il mese da liquidare è uno solo.** Senza argomento è il mese precedente; con `YYYY-MM` è quello indicato. Dalla stessa data di primo giorno del mese derivano sia la finestra delle lezioni sia il nome del rendiconto, così che i due non possano divergere. Il comando rifiuta un formato diverso da `YYYY-MM` e rifiuta il **mese in corso o futuro**, terminando con errore dati senza elaborare nulla: liquidare un mese non concluso trasferirebbe lezioni che possono ancora essere cancellate.

**Un guasto resta confinato alla propria unità di lavoro.** L'elaborazione mensile intercetta gli errori per insegnante e quella giornaliera per lezione: una riga problematica non costa il compenso a tutti gli altri, e ogni posizione o bonifico non riuscito è registrato come segnalazione dell'esecuzione (si veda [Area amministrativa](/guides/amministrazione)). Un bonifico aggregato conta **solo il denaro effettivamente arrivato**: una posizione il cui trasferimento è fallito non entra nell'importo né nelle lezioni del bonifico, mentre un importo negativo lo riduce comunque, così che chi deve denaro non se lo veda pagare.

**Il PDF di un documento non si frappone mai fra il documento e il denaro.** L'ordine è emettere il documento, trasferire e solo allora salvare la copia PDF per il rendiconto: l'emissione è irreversibile, le lezioni sono già liquidate, e un errore di generazione del PDF che bloccasse il trasferimento lascerebbe il documento emesso, il denaro fermo e una riesecuzione incapace di recuperarlo. Un PDF non generabile lascia la posizione liquidata, con il proprio documento e la riga del rendiconto priva del nome del file; il PDF resta rigenerabile su richiesta. Lo stesso vale per i messaggi di posta e le ricevute emesse dopo l'emissione del documento.

Ogni passaggio alimenta un rendiconto inviato all'amministrazione insieme ai documenti emessi. Le posizioni registrate e le somme effettivamente movimentate, lezione per lezione, restano consultabili dall'area amministrativa: si veda [Area amministrativa e controllo operativo](/guides/amministrazione).

Un errore su un singolo soggetto non interrompe l'elaborazione degli altri: è una scelta deliberata, perché una posizione problematica non deve costare il compenso a tutti gli altri. Ne consegue però che un'elaborazione può concludersi correttamente pur avendo saltato qualcuno, quindi ogni esecuzione viene registrata insieme alle posizioni che non è riuscita a trattare: l'esito complessivo va sempre letto insieme a quell'elenco.

## Documenti fiscali

Ogni movimento è accompagnato dal documento che il soggetto avente diritto emette verso quello che deve pagare, e il tipo di documento dipende dal regime fiscale dell'emittente: fattura elettronica trasmessa al Sistema di Interscambio, fattura esterna fuori dal canale telematico, o ricevuta per compenso occasionale. I regimi ammessi sono esposti nella sezione [InvoiceLegislation](/api/invoice-legislation) della API Reference.

Il ciclo di vita dei documenti, gli esiti non ordinari della trasmissione telematica, il trattamento della ritenuta d'acconto e dell'imposta di bollo sulle ricevute occasionali e le rettifiche in diminuzione sono descritti in [Documenti fiscali e ricevute](/guides/documenti-fiscali).

## Sintesi

- La famiglia paga con carta; l'importo viene incassato dall'insegnante o dalla scuola esterna di competenza, non dalla piattaforma.
- Con cadenza mensile — e giornaliera per gli ordini scaduti o rimborsati — il sistema determina quanto spetta a ciascun soggetto in base alle ore effettivamente insegnate nel mese.
- L'elaborazione emette i documenti fiscali di ogni movimento e dispone i trasferimenti: prima la quota della piattaforma, poi, se l'incasso era della scuola esterna, la quota dell'insegnante, infine il bonifico bancario verso ciascun avente diritto.
- L'unica somma che non attende la liquidazione è il premio assicurativo, accreditato alla piattaforma contestualmente al pagamento.
- Un rimborso avviene sempre sul conto che aveva incassato.

## Limiti attuali

- Il credito che una famiglia invitata ha fatto riconoscere alla famiglia invitante non viene annullato se la lezione corrispondente viene successivamente rimborsata; il credito *speso* sulla lezione rimborsata, invece, torna alla famiglia. Si veda [Crediti e programma referral](/guides/referral-crediti).
- Il credito maturato dagli insegnanti sulle lezioni scontate è acceso sul branch `develop` e matura solo sulle lezioni incassate dall'insegnante; l'indennizzo sulle lezioni gratuite è ancora spento: si veda [Crediti degli insegnanti](/guides/crediti-insegnanti).
- La prenotazione **non controlla lo stato reale dell'account Stripe** dell'insegnante, ma solo che esista: una famiglia può prenotare un insegnante che incassa in prima persona con l'account sospeso, e il problema emerge al checkout. La verifica dell'account, esposta dal branch `develop`, è per ora l'unica protezione; si veda [Insegnanti](/guides/insegnanti#verifica-dellaccount-stripe).
- Non è disponibile alcuna interfaccia che esponga a insegnanti e famiglie lo storico analitico dei movimenti: i documenti fiscali restano l'unica rappresentazione consultabile dei flussi economici.
