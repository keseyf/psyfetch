# psy.fetch (front)

## Rodar local
1. No `.env` do back: `CORS_ORIGINS=http://localhost:5173` e reinicie.
2. Aqui: `npm install`, `cp .env.example .env`, coloque a mesma chave em `API_KEY`.
3. `npm run dev` e abra http://localhost:5173

## Vercel
Root Directory: `front`. Variáveis:
- `API_URL`: endereço público do back (https, sem barra no final)
- `API_KEY`: a chave do back
- `VITE_DOWNLOAD_URL`: o mesmo endereço do back

No back: `CORS_ORIGINS=https://seu-front.vercel.app` e `TRUST_PROXY=1`.
