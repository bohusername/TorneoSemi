# TorneoSemi

Sito web per il torneo locale di calcetto con classifica e calendario partite.

## Caratteristiche

- Visualizza la classifica basata sui risultati delle partite
- Mostra partite giocate e partite ancora da giocare
- Integrazione con Supabase per salvare squadre e partite
- Design moderno con Tailwind CSS e DaisyUI
- Nessun tracker esterno, nessun dato personale richiesto nel frontend

## Installazione

1. Installa le dipendenze:

```bash
npm install
```

2. Crea un file `.env` nella radice del progetto con le variabili Supabase:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

3. Avvia il progetto in sviluppo:

```bash
npm run dev
```

## Schema Supabase consigliato

Nella tua console Supabase crea due tabelle:

### teams

- `id` - integer, primary key
- `name` - text
- `logo_url` - text (opzionale)

### matches

- `id` - integer, primary key
- `date` - timestamp with time zone
- `home_team_id` - integer (relazione con `teams.id`)
- `away_team_id` - integer (relazione con `teams.id`)
- `home_score` - integer (nullable)
- `away_score` - integer (nullable)

## Privacy e conformità

- I dati sono gestiti tramite Supabase, un backend controllato dal proprietario del torneo.
- Il frontend non invia dati a tracker esterni.
- Conserva solo le informazioni strettamente necessarie per la competizione.

## Note

Questo progetto mostra solo la parte di classifica e calendario, come richiesto. Puoi estenderlo aggiungendo pagine per dettagli delle squadre, cronologia dei gol o risultati in tempo reale.
