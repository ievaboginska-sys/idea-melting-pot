# Idea Melting Pot – No idea is too crazy

Laika budžets: 1 stunda. Stack: Next.js 16 (App Router, TS, Tailwind) + Supabase (`@supabase/ssr`) + Vercel.

Darba kārtība: pēc katras fāzes apstājamies, jūs pārbaudāt un uztaisāt commit.

## Lēmumi
- **Viesis (neielogots):** redz tikai ideju priekšskatījumu – title + pirmie ~120 simboli no description. Nav autora, nav reakciju, nav leaderboard. Lai redzētu pilnu ideju un balsotu – jāielogojas.
  - Drošība DB līmenī: `ideas`/`reactions` SELECT tikai `authenticated`; viesiem – `security definer` funkcija `idea_previews()`, kas atgriež tikai saīsināto tekstu.
- **Autors:** rāda e-pastu; saglabā kolonnā `ideas.author_email`, ko aizpilda trigeris no `auth.jwt()` (lietotājs to nevar viltot).
- **UI valoda:** angļu. Stils: minimāls Tailwind, oranžs "melting pot" akcents.
- **Garumi:** title 1–100, description 1–2000.
- **Labošana:** atsevišķa lapa `/ideas/[id]/edit`; nav atsevišķas idejas lapas.
- **Dzēšana:** ar apstiprinājumu (`confirm()`). "Edited" nerāda.
- **Savas idejas:** reakciju skaiti redzami, pogas atslēgtas.
- **Leaderboard:** top 10 pēc 🔥, vienādam skaitam – jaunākā augstāk; tikai ielogotiem.
- **Reakcijas:** Server Action + `revalidatePath`, bez optimistic UI.
- **Atslēga:** jaunā `sb_publishable_...` → `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

---

## Fāze 0 – Projekts
- [x] Next.js projekts izveidots šajā mapē (TS, Tailwind, ESLint, App Router, `src/`)
- [x] Instalēt `@supabase/supabase-js` un `@supabase/ssr`
- [x] `.env.local` ar tikai `NEXT_PUBLIC_SUPABASE_URL` un `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (tukšas vērtības – aizpildāt jūs)
- [x] `.env.example` bez vērtībām; `.gitignore` izņēmums `!.env.example`
- [x] Git commit

## Fāze 1 – Datubāze (SQL, ko palaižat Supabase SQL Editor)

### Tabula `ideas`
| kolonna | tips | piezīmes |
|---|---|---|
| `id` | `uuid` PK | `default gen_random_uuid()` |
| `user_id` | `uuid` not null | FK → `auth.users(id)` `on delete cascade`, `default auth.uid()` |
| `author_email` | `text` not null | aizpilda trigeris no `auth.jwt()->>'email'` |
| `title` | `text` not null | check: 1–100 simboli (pēc trim) |
| `description` | `text` not null | check: 1–2000 simboli (pēc trim) |
| `created_at` | `timestamptz` not null | `default now()` |
| `updated_at` | `timestamptz` not null | `default now()`, atjauno trigeris pie update |

Indekss: `ideas (created_at desc)`.

### Tabula `reactions`
| kolonna | tips | piezīmes |
|---|---|---|
| `id` | `uuid` PK | `default gen_random_uuid()` |
| `idea_id` | `uuid` not null | FK → `ideas(id)` `on delete cascade` |
| `user_id` | `uuid` not null | FK → `auth.users(id)` `on delete cascade`, `default auth.uid()` |
| `emoji` | `text` not null | check: `in ('fire','exploding_head','joy','bulb')` |
| `created_at` | `timestamptz` not null | `default now()` |

- **Unique constraint:** `(idea_id, user_id, emoji)` → katrs lietotājs katru emociju katrai idejai var dot tikai 1×.
- Indekss: `reactions (idea_id)`.
- "Klikšķis vēlreiz noņem" = app dzēš esošo rindu (toggle), nevis update.

### Skats `idea_stats` (skaitiem un leaderboardam)
- `create view ... with (security_invoker = true)` → ievēro RLS no pamattabulām.
- Kolonnas: visas `ideas` kolonnas + `fire_count`, `exploding_head_count`, `joy_count`, `bulb_count` (`count(*) filter (where emoji = ...)`).
- Feed: `order by created_at desc`. Leaderboard: `order by fire_count desc, created_at desc limit 10`.

### RLS – `ideas` (RLS ieslēgts)
| darbība | kas drīkst | noteikums |
|---|---|---|
| SELECT | `authenticated` | `true` (viesiem – tikai `idea_previews()` funkcija) |
| INSERT | `authenticated` | `with check (user_id = auth.uid())` |
| UPDATE | `authenticated` | `using (user_id = auth.uid()) with check (user_id = auth.uid())` |
| DELETE | `authenticated` | `using (user_id = auth.uid())` |

### RLS – `reactions` (RLS ieslēgts)
| darbība | kas drīkst | noteikums |
|---|---|---|
| SELECT | `authenticated` | `true` |
| INSERT | `authenticated` | `with check (user_id = auth.uid() and not exists (select 1 from ideas where ideas.id = idea_id and ideas.user_id = auth.uid()))` → **nevar reaģēt uz savu ideju arī apejot UI** |
| UPDATE | — | nav policy → aizliegts |
| DELETE | `authenticated` | `using (user_id = auth.uid())` |

- [x] Uzrakstīt `supabase/schema.sql`
- [ ] Jūs palaižat SQL Editor, pārbaudām Table Editor
- [ ] Supabase Auth: izslēgt "Confirm email" (Authentication → Providers/Sign In → Email)

## Fāze 2 – Supabase klients + Auth
- [x] Pārbaudīt aktuālo `@supabase/ssr` Next.js dokumentāciju (Next 16 → `src/proxy.ts`, `getClaims()`)
- [x] `src/lib/supabase/server.ts`, `src/lib/supabase/proxy.ts` + `src/proxy.ts` (sesijas atjaunošana, /leaderboard un /ideas tikai ielogotiem)
- [x] Lapas: `/login`, `/signup` (email + parole), Server Actions
- [x] Izlogošanās poga headerī, headerī redzams, kurš ielogojies
- [ ] Pārbaude: reģistrēties → ielogoties → izlogoties

## Fāze 3 – Idejas (CRUD)
- [x] Sākumlapa `/`: ielogotam – visas idejas no `idea_stats` (jaunākās augšā, autors, reakciju skaiti); viesim – `idea_previews()` + aicinājums ielogoties
- [x] Forma jaunai idejai (tikai ielogotiem)
- [x] Labot/dzēst pogas redzamas tikai autoram; labošana `/ideas/[id]/edit`
- [x] Server Actions + `revalidatePath`
- [ ] Pārbaude: ar 2 lietotājiem – B nevar labot/dzēst A ideju (arī RLS līmenī)

## Fāze 4 – Reakcijas
- [ ] 4 pogas: 🔥 I'd build this, 🤯 Crazy, 😂 Funny, 💡 Smart, ar skaitu
- [ ] Izcelta, ja es jau esmu nospiedis; klikšķis = pievienot / noņemt
- [ ] Uz savām idejām pogas atslēgtas (skaiti redzami)
- [ ] Pārbaude: toggle strādā, dubultklikšķis nerada dublikātu (unique constraint)

## Fāze 5 – Leaderboard
- [ ] `/leaderboard`: top 10 pēc 🔥 skaita (tikai ielogotiem, viesi → `/login`)
- [ ] Navigācija headerī: Feed / Leaderboard

## Fāze 6 – Deploy
- [ ] `npm run build` lokāli bez kļūdām
- [ ] Push uz GitHub, imports Vercel
- [ ] Vercel env vars: tie paši 2 publiskie mainīgie
- [ ] Supabase Auth → URL Configuration: pievienot Vercel domēnu
- [ ] Smoke test produkcijā

---

## Not today
Komentāri, bildes, anonimitāte, kategorijas, meklēšana, profili, paziņojumi, reakcijas uz savām idejām.
