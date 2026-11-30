# Manikka

**Prove your income. Unlock credit.** Manikka turns informal earnings (M-Pesa, Stripe, brand deals, clients) into a verified income report a lender can read. The report is free for the earner. Lenders pay for the proof.

Manikka is not a licensed credit bureau and not a lender.

## Run locally

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:43123](http://127.0.0.1:43123).

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server on port **43123** |
| `npm run build` | Production build |
| `npm run start` | Serve the production build on 43123 |
| `npm run lint` | ESLint |

Sign-in uses Supabase; copy `.env.example` to `.env.local` and add your keys.
