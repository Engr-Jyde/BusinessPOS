# FlowPOS

White-label POS system for small food businesses.

## Quick Start

1. `npm install`
2. `cd client && npm install`
3. `npm run dev` (from root)
4. Open http://localhost:5173
5. Admin passcode: **9999**
6. Staff passcode: **1234**
7. Go to Settings > Appearance to brand the system

## Reset

Delete `flowpos.db` to reset all data and reseed defaults.

## Access on same WiFi

http://[your-local-ip]:5173

## Future Deployment

- Frontend → Vercel
- Backend → Railway
- Database → Supabase
- Replace `api.js` with `supabase.js`
