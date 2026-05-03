# Registro Elettronico Arcadia

Un'applicazione web per la gestione digitale del registro scolastico della scuola privata Arcadia, ispirata ad Axios.

## Stack Tecnologico

- **Frontend**: React + Vite + TypeScript
- **Styling**: Tailwind CSS v3 + shadcn/ui
- **Backend**: Supabase (Auth + Database)
- **Deployment**: Vercel

## Funzionalità

- Autenticazione basata su ruoli (Admin, Docente, Genitore)
- Dashboard personalizzate per ogni ruolo
- Interfaccia responsive e moderna

## Setup Locale

### Prerequisiti

- Node.js (versione 18+)
- npm o yarn

### Installazione

1. Clona il repository:
   ```bash
   git clone <repository-url>
   cd arcadia-registro
   ```

2. Installa le dipendenze:
   ```bash
   npm install
   ```

3. Configura le variabili d'ambiente:
   - Copia `.env.example` in `.env.local`
   - Inserisci i tuoi valori Supabase:
     ```
     VITE_SUPABASE_URL=your_supabase_project_url
     VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
     ```

4. Avvia il server di sviluppo:
   ```bash
   npm run dev
   ```

L'applicazione sarà disponibile su `http://localhost:5173`

## Struttura del Progetto

```
src/
├── components/
│   ├── ui/          # Componenti shadcn/ui
│   └── layout/      # Layout components (Sidebar, Header, etc.)
├── pages/
│   ├── auth/        # Pagine di autenticazione
│   ├── admin/       # Dashboard amministratore
│   ├── docente/     # Dashboard docente
│   └── genitore/    # Dashboard genitore
├── lib/
│   ├── supabase.ts  # Client Supabase
│   └── utils.ts     # Utility functions
├── hooks/           # Custom hooks
├── types/           # TypeScript type definitions
└── routes/          # Route protection components
```

## Deployment

L'applicazione è configurata per il deployment su Vercel. Assicurati di configurare le variabili d'ambiente nel pannello di controllo di Vercel.

## Contributi

Per contribuire al progetto, apri una issue o una pull request.

## Licenza

Questo progetto è privato e riservato alla scuola Arcadia.
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
