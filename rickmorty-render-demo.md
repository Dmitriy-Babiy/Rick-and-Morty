# Rick & Morty: демо всех режимов рендеринга в Next.js

Проект-песочница, где одни и те же данные (персонажи из [Rick and Morty API](https://rickandmortyapi.com)) рендерятся пятью разными способами. На каждой странице видно **где** и **когда** сгенерировался HTML — так разница между режимами становится наглядной.

## Что покрывает демо

| Маршрут | Режим | Где рендерится HTML | Когда обновляются данные |
|---------|-------|---------------------|--------------------------|
| `/csr` | **CSR** (Client-Side Rendering) | В браузере | При каждом открытии страницы |
| `/ssr` | **SSR** (Server-Side Rendering) | На сервере при каждом запросе | При каждом запросе |
| `/ssg` | **SSG** (Static Site Generation) | На сервере один раз при `build` | Никогда (до следующего билда) |
| `/isr` | **ISR** (Incremental Static Regeneration) | На сервере, потом пересобирается | Раз в `revalidate` секунд |
| `/rsc` | **RSC** (React Server Components, кэш) | На сервере, кэшируется | По стратегии fetch |

> В App Router (Next 13+) нет старых `getServerSideProps` / `getStaticProps`. Режим определяется параметрами `fetch()` и директивами вроде `export const dynamic`. В этой инструкции на каждой странице явно прописано, какой режим включён и почему.

---

## Шаг 1. Создание проекта

```bash
npx create-next-app@latest rickmorty-render-demo \
  --typescript --app --no-tailwind --no-src-dir --no-eslint --import-alias "@/*"

cd rickmorty-render-demo
```

На вопросы выбери: TypeScript — Yes, App Router — Yes, Tailwind — No (стилизуем чистым CSS, чтобы было прозрачнее), `src/` — No.

## Шаг 2. Настройка `next.config.js`

Заменить содержимое файла:

```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  // Разрешаем картинки персонажей с домена API
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'rickandmortyapi.com',
        pathname: '/api/character/avatar/**',
      },
    ],
  },
};

module.exports = nextConfig;
```

## Шаг 3. Структура файлов

После всех шагов получится так:

```
rickmorty-render-demo/
├── app/
│   ├── components/
│   │   ├── CharacterCard.tsx
│   │   ├── CharacterGrid.tsx
│   │   └── ModeBadge.tsx
│   ├── csr/page.tsx
│   ├── ssr/page.tsx
│   ├── ssg/page.tsx
│   ├── isr/page.tsx
│   ├── rsc/page.tsx
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── lib/
│   ├── api.ts
│   └── types.ts
├── next.config.js
├── package.json
└── tsconfig.json
```

---

## Шаг 4. Общие модули

### `lib/types.ts`

Типы для ответа API:

```ts
export interface Character {
  id: number;
  name: string;
  status: 'Alive' | 'Dead' | 'unknown';
  species: string;
  type: string;
  gender: string;
  origin: { name: string; url: string };
  location: { name: string; url: string };
  image: string;
  episode: string[];
  url: string;
  created: string;
}

export interface ApiResponse {
  info: {
    count: number;
    pages: number;
    next: string | null;
    prev: string | null;
  };
  results: Character[];
}
```

### `lib/api.ts`

Один URL — но к нему мы будем обращаться с разными параметрами `fetch`, и в этом вся суть демо.

```ts
export const API_URL = 'https://rickandmortyapi.com/api/character';
```

---

## Шаг 5. Компоненты UI

### `app/components/CharacterCard.tsx`

```tsx
import { Character } from '@/lib/types';

export function CharacterCard({ character }: { character: Character }) {
  const statusColor =
    character.status === 'Alive'
      ? 'var(--accent-green)'
      : character.status === 'Dead'
      ? 'var(--accent-red)'
      : 'var(--text-dim)';

  return (
    <article className="card">
      <div className="card-image-wrap">
        <img src={character.image} alt={character.name} loading="lazy" />
        <div className="card-id">#{String(character.id).padStart(3, '0')}</div>
      </div>
      <div className="card-body">
        <h3 className="card-name">{character.name}</h3>
        <div className="card-meta">
          <span className="card-status" style={{ color: statusColor }}>
            ● {character.status}
          </span>
          <span className="card-species">{character.species}</span>
        </div>
        <div className="card-location">
          <span className="card-label">LAST SEEN</span>
          <span className="card-value">{character.location.name}</span>
        </div>
      </div>
    </article>
  );
}
```

### `app/components/CharacterGrid.tsx`

```tsx
import { Character } from '@/lib/types';
import { CharacterCard } from './CharacterCard';

export function CharacterGrid({ characters }: { characters: Character[] }) {
  return (
    <div className="grid">
      {characters.map((c) => (
        <CharacterCard key={c.id} character={c} />
      ))}
    </div>
  );
}
```

### `app/components/ModeBadge.tsx`

Плашка вверху каждой страницы с описанием режима и временными метками.
`'use client'` нужен, чтобы получить время рендера на клиенте через `useEffect`.

```tsx
'use client';

import { useEffect, useState } from 'react';

interface Props {
  mode: 'CSR' | 'SSR' | 'SSG' | 'ISR' | 'RSC';
  description: string;
  /** Время генерации HTML на сервере. Для CSR не передаётся. */
  serverRenderTime?: string;
}

export function ModeBadge({ mode, description, serverRenderTime }: Props) {
  const [clientTime, setClientTime] = useState<string | null>(null);

  useEffect(() => {
    setClientTime(new Date().toISOString());
  }, []);

  return (
    <section className="mode-badge">
      <div className="mode-badge-header">
        <span className="mode-badge-tag">MODE</span>
        <h1 className="mode-badge-title">{mode}</h1>
      </div>
      <p className="mode-badge-desc">{description}</p>
      <div className="mode-badge-times">
        <div>
          <span className="mode-badge-label">SERVER RENDER</span>
          <code>{serverRenderTime ?? '— (не выполняется на сервере)'}</code>
        </div>
        <div>
          <span className="mode-badge-label">CLIENT MOUNT</span>
          <code>{clientTime ?? 'hydrating...'}</code>
        </div>
      </div>
      <p className="mode-badge-hint">
        Открой DevTools → Network → ответ для этого URL → вкладка Preview.
        Если в HTML уже есть карточки — рендер был на сервере. Если пусто — это CSR.
      </p>
    </section>
  );
}
```

---

## Шаг 6. Корневой layout и главная страница

### `app/layout.tsx`

```tsx
import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
  title: 'Rendering Modes Demo · Rick & Morty',
  description: 'CSR / SSR / SSG / ISR / RSC на одном API',
};

const links = [
  { href: '/', label: 'Home' },
  { href: '/csr', label: 'CSR' },
  { href: '/ssr', label: 'SSR' },
  { href: '/ssg', label: 'SSG' },
  { href: '/isr', label: 'ISR' },
  { href: '/rsc', label: 'RSC' },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="topbar">
          <div className="topbar-brand">
            <span className="topbar-dot" />
            rendering<span className="topbar-accent">.lab</span>
          </div>
          <nav className="topbar-nav">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="topbar-link">
                {l.label}
              </Link>
            ))}
          </nav>
        </header>
        <main className="main">{children}</main>
        <footer className="footer">
          data · rickandmortyapi.com · built with next.js app router
        </footer>
      </body>
    </html>
  );
}
```

### `app/page.tsx`

```tsx
import Link from 'next/link';

const modes = [
  { href: '/csr', name: 'CSR', tagline: 'Client-Side Rendering', text: 'Пустой HTML, данные грузятся в браузере после mount.' },
  { href: '/ssr', name: 'SSR', tagline: 'Server-Side Rendering', text: 'HTML генерируется на сервере при каждом запросе.' },
  { href: '/ssg', name: 'SSG', tagline: 'Static Generation', text: 'HTML генерируется один раз при build, дальше отдаётся как файл.' },
  { href: '/isr', name: 'ISR', tagline: 'Incremental Static Regeneration', text: 'Как SSG, но пересобирается раз в N секунд.' },
  { href: '/rsc', name: 'RSC', tagline: 'React Server Components', text: 'Серверный компонент с кэшированным fetch.' },
];

export default function Home() {
  return (
    <div className="home">
      <div className="home-intro">
        <h1 className="home-title">rendering modes</h1>
        <p className="home-sub">
          одни и те же 20 персонажей. пять разных способов доставить их в браузер.
        </p>
      </div>
      <div className="home-grid">
        {modes.map((m) => (
          <Link key={m.href} href={m.href} className="home-card">
            <div className="home-card-name">{m.name}</div>
            <div className="home-card-tag">{m.tagline}</div>
            <p className="home-card-text">{m.text}</p>
            <span className="home-card-arrow">→</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
```

---

## Шаг 7. Страницы режимов

### `app/csr/page.tsx` — CSR

`'use client'` + `useEffect` для загрузки данных в браузере. На сервере отдаётся пустая разметка.

```tsx
'use client';

import { useEffect, useState } from 'react';
import { ModeBadge } from '../components/ModeBadge';
import { CharacterGrid } from '../components/CharacterGrid';
import { Character, ApiResponse } from '@/lib/types';
import { API_URL } from '@/lib/api';

export default function CSRPage() {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(API_URL)
      .then((r) => r.json())
      .then((data: ApiResponse) => setCharacters(data.results))
      .catch((e) => setError(String(e)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <ModeBadge
        mode="CSR"
        description="Страница помечена 'use client'. Сервер отдаёт пустой HTML, а данные подгружаются через fetch в useEffect уже в браузере. Самый медленный first paint, но проще всего реализовать."
      />
      {loading && <div className="status">loading from browser...</div>}
      {error && <div className="status status-error">error: {error}</div>}
      {!loading && !error && <CharacterGrid characters={characters} />}
    </>
  );
}
```

### `app/ssr/page.tsx` — SSR

`cache: 'no-store'` заставляет Next рендерить страницу заново при каждом запросе.

```tsx
import { ModeBadge } from '../components/ModeBadge';
import { CharacterGrid } from '../components/CharacterGrid';
import { ApiResponse } from '@/lib/types';
import { API_URL } from '@/lib/api';

// Гарантируем динамический рендер
export const dynamic = 'force-dynamic';

async function getCharacters() {
  const res = await fetch(API_URL, { cache: 'no-store' });
  if (!res.ok) throw new Error('failed to fetch');
  const data: ApiResponse = await res.json();
  return data.results;
}

export default async function SSRPage() {
  const characters = await getCharacters();
  const serverRenderTime = new Date().toISOString();

  return (
    <>
      <ModeBadge
        mode="SSR"
        description="Серверный компонент с fetch(..., { cache: 'no-store' }). На каждый запрос Next.js рендерит страницу заново — обнови несколько раз и увидь, как SERVER RENDER меняется."
        serverRenderTime={serverRenderTime}
      />
      <CharacterGrid characters={characters} />
    </>
  );
}
```

### `app/ssg/page.tsx` — SSG

`cache: 'force-cache'` (это дефолт) + отсутствие `revalidate` = страница пресобирается на `next build` и больше не меняется.

```tsx
import { ModeBadge } from '../components/ModeBadge';
import { CharacterGrid } from '../components/CharacterGrid';
import { ApiResponse } from '@/lib/types';
import { API_URL } from '@/lib/api';

async function getCharacters() {
  // force-cache — дефолт, оставляю явно для наглядности
  const res = await fetch(API_URL, { cache: 'force-cache' });
  if (!res.ok) throw new Error('failed to fetch');
  const data: ApiResponse = await res.json();
  return data.results;
}

export default async function SSGPage() {
  const characters = await getCharacters();
  const serverRenderTime = new Date().toISOString();

  return (
    <>
      <ModeBadge
        mode="SSG"
        description="Серверный компонент с fetch(..., { cache: 'force-cache' }). HTML генерируется один раз во время next build. Обновляй страницу — SERVER RENDER не меняется до следующего билда."
        serverRenderTime={serverRenderTime}
      />
      <CharacterGrid characters={characters} />
    </>
  );
}
```

### `app/isr/page.tsx` — ISR

`next: { revalidate: 30 }` — Next.js кэширует страницу, но раз в 30 секунд в фоне пересобирает её.

```tsx
import { ModeBadge } from '../components/ModeBadge';
import { CharacterGrid } from '../components/CharacterGrid';
import { ApiResponse } from '@/lib/types';
import { API_URL } from '@/lib/api';

async function getCharacters() {
  const res = await fetch(API_URL, { next: { revalidate: 30 } });
  if (!res.ok) throw new Error('failed to fetch');
  const data: ApiResponse = await res.json();
  return data.results;
}

export default async function ISRPage() {
  const characters = await getCharacters();
  const serverRenderTime = new Date().toISOString();

  return (
    <>
      <ModeBadge
        mode="ISR"
        description="fetch(..., { next: { revalidate: 30 } }). Страница работает как SSG, но раз в 30 секунд Next в фоне пересобирает её. Обновляй F5 быстро — время одно, подожди 30 сек и обнови — изменится."
        serverRenderTime={serverRenderTime}
      />
      <CharacterGrid characters={characters} />
    </>
  );
}
```

### `app/rsc/page.tsx` — RSC + теги для on-demand revalidation

Это всё ещё SSG по сути, но показывает мощь App Router — тегированный кэш, который можно сбрасывать вручную через `revalidateTag` (например, по вебхуку).

```tsx
import { ModeBadge } from '../components/ModeBadge';
import { CharacterGrid } from '../components/CharacterGrid';
import { ApiResponse } from '@/lib/types';
import { API_URL } from '@/lib/api';

async function getCharacters() {
  // Тегированный кэш: можно инвалидировать через revalidateTag('characters')
  const res = await fetch(API_URL, { next: { tags: ['characters'] } });
  if (!res.ok) throw new Error('failed to fetch');
  const data: ApiResponse = await res.json();
  return data.results;
}

export default async function RSCPage() {
  const characters = await getCharacters();
  const serverRenderTime = new Date().toISOString();

  return (
    <>
      <ModeBadge
        mode="RSC"
        description="React Server Component с тегированным кэшем. Данные кэшируются бессрочно, но любой Server Action или Route Handler может вызвать revalidateTag('characters') и сбросить кэш — это и есть on-demand ISR."
        serverRenderTime={serverRenderTime}
      />
      <CharacterGrid characters={characters} />
    </>
  );
}
```

---

## Шаг 8. Стили — `app/globals.css`

Эстетика — ретро-сай-фай терминал (тёмный фон, янтарный и зелёный акценты, моноширинный шрифт). Скопируй целиком:

```css
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&family=Space+Grotesk:wght@500;700&display=swap');

:root {
  --bg: #0a0e0a;
  --bg-elevated: #11161a;
  --bg-card: #161c1f;
  --border: #1f2a2e;
  --border-bright: #2a3b40;
  --text: #d8e4d8;
  --text-dim: #6b7d73;
  --accent-green: #7dd87d;
  --accent-amber: #f4b840;
  --accent-red: #ff6b6b;
  --accent-cyan: #5fd4d6;
}

* { box-sizing: border-box; margin: 0; padding: 0; }

html, body {
  background: var(--bg);
  color: var(--text);
  font-family: 'JetBrains Mono', monospace;
  min-height: 100vh;
  background-image:
    radial-gradient(at 0% 0%, rgba(125, 216, 125, 0.04) 0px, transparent 50%),
    radial-gradient(at 100% 100%, rgba(244, 184, 64, 0.04) 0px, transparent 50%);
}

/* === TOPBAR === */
.topbar {
  display: flex; align-items: center; justify-content: space-between;
  padding: 1.25rem 2rem;
  border-bottom: 1px solid var(--border);
  background: rgba(10, 14, 10, 0.85);
  backdrop-filter: blur(8px);
  position: sticky; top: 0; z-index: 10;
}
.topbar-brand {
  font-weight: 700; font-size: 1rem; letter-spacing: -0.02em;
  display: flex; align-items: center; gap: 0.5rem;
}
.topbar-dot {
  width: 8px; height: 8px; border-radius: 50%;
  background: var(--accent-green);
  box-shadow: 0 0 12px var(--accent-green);
  animation: pulse 2s infinite;
}
@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
.topbar-accent { color: var(--accent-amber); }
.topbar-nav { display: flex; gap: 1.5rem; }
.topbar-link {
  color: var(--text-dim); text-decoration: none;
  font-size: 0.85rem; letter-spacing: 0.05em;
  transition: color 0.2s;
}
.topbar-link:hover { color: var(--accent-amber); }

/* === MAIN === */
.main {
  max-width: 1280px; margin: 0 auto; padding: 2rem;
}

/* === HOME === */
.home-intro { margin-bottom: 3rem; padding: 2rem 0; }
.home-title {
  font-family: 'Space Grotesk', sans-serif;
  font-size: clamp(2.5rem, 6vw, 4.5rem);
  letter-spacing: -0.04em; line-height: 1;
  background: linear-gradient(135deg, var(--accent-green), var(--accent-amber));
  -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  margin-bottom: 1rem;
}
.home-sub { color: var(--text-dim); font-size: 1rem; max-width: 50ch; }
.home-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1rem;
}
.home-card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  padding: 1.5rem;
  text-decoration: none;
  color: var(--text);
  position: relative;
  transition: all 0.2s ease;
  display: block;
}
.home-card:hover {
  border-color: var(--accent-amber);
  background: var(--bg-elevated);
  transform: translateY(-2px);
}
.home-card-name {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 2rem; font-weight: 700;
  color: var(--accent-amber);
  letter-spacing: -0.02em;
}
.home-card-tag {
  font-size: 0.75rem; color: var(--text-dim);
  letter-spacing: 0.1em; text-transform: uppercase;
  margin-top: 0.25rem;
}
.home-card-text {
  margin-top: 1rem; font-size: 0.85rem;
  color: var(--text); line-height: 1.5;
}
.home-card-arrow {
  position: absolute; top: 1.5rem; right: 1.5rem;
  color: var(--text-dim);
  transition: transform 0.2s, color 0.2s;
}
.home-card:hover .home-card-arrow {
  transform: translateX(4px); color: var(--accent-amber);
}

/* === MODE BADGE === */
.mode-badge {
  background: var(--bg-card);
  border: 1px solid var(--border-bright);
  border-left: 3px solid var(--accent-amber);
  padding: 1.5rem 2rem;
  margin-bottom: 2rem;
}
.mode-badge-header { display: flex; align-items: baseline; gap: 1rem; }
.mode-badge-tag {
  font-size: 0.7rem; color: var(--text-dim);
  letter-spacing: 0.2em;
}
.mode-badge-title {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 2.5rem; font-weight: 700;
  color: var(--accent-amber);
  letter-spacing: -0.03em;
}
.mode-badge-desc {
  color: var(--text); font-size: 0.9rem;
  line-height: 1.6; margin-top: 0.75rem;
  max-width: 75ch;
}
.mode-badge-times {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1rem;
  margin-top: 1.5rem;
  padding-top: 1rem;
  border-top: 1px dashed var(--border);
}
.mode-badge-times > div { display: flex; flex-direction: column; gap: 0.25rem; }
.mode-badge-label {
  font-size: 0.7rem; color: var(--text-dim); letter-spacing: 0.15em;
}
.mode-badge-times code {
  color: var(--accent-green); font-size: 0.85rem;
}
.mode-badge-hint {
  margin-top: 1rem; font-size: 0.75rem;
  color: var(--text-dim); font-style: italic;
}

/* === GRID === */
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 1rem;
}

/* === CARD === */
.card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  overflow: hidden;
  transition: all 0.2s;
}
.card:hover { border-color: var(--border-bright); transform: translateY(-2px); }
.card-image-wrap { position: relative; aspect-ratio: 1; overflow: hidden; }
.card-image-wrap img {
  width: 100%; height: 100%; object-fit: cover;
  filter: saturate(0.85) contrast(1.05);
}
.card-id {
  position: absolute; top: 0.5rem; left: 0.5rem;
  background: rgba(10, 14, 10, 0.85);
  padding: 0.25rem 0.5rem;
  font-size: 0.7rem; color: var(--accent-amber);
  letter-spacing: 0.1em;
}
.card-body { padding: 1rem; }
.card-name {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 1.05rem; font-weight: 700;
  letter-spacing: -0.01em;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.card-meta {
  display: flex; align-items: center; gap: 0.75rem;
  margin-top: 0.5rem; font-size: 0.75rem;
}
.card-species { color: var(--text-dim); }
.card-location {
  margin-top: 0.75rem;
  display: flex; flex-direction: column; gap: 0.15rem;
  padding-top: 0.75rem;
  border-top: 1px dashed var(--border);
}
.card-label {
  font-size: 0.65rem; color: var(--text-dim);
  letter-spacing: 0.15em;
}
.card-value {
  font-size: 0.8rem; color: var(--text);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}

/* === STATUS === */
.status {
  padding: 2rem; text-align: center;
  color: var(--text-dim); font-size: 0.9rem;
}
.status-error { color: var(--accent-red); }

/* === FOOTER === */
.footer {
  text-align: center; padding: 2rem;
  color: var(--text-dim); font-size: 0.75rem;
  letter-spacing: 0.15em; border-top: 1px solid var(--border);
  margin-top: 4rem;
}
```

---

## Шаг 9. Запуск

```bash
# dev-режим (всё рендерится "на лету", даже SSG/ISR)
npm run dev

# продакшн-сборка — здесь видна реальная разница режимов
npm run build
npm run start
```

После `npm run build` Next выведет таблицу со всеми маршрутами и пометит каждый:

```
Route (app)                              Size     First Load JS
┌ ○ /                                    ...      ...
├ ○ /csr                                 ...      ...
├ ƒ /ssr                                 ...      ...
├ ○ /ssg                                 ...      ...
├ ○ /isr                                 ...      ...
└ ○ /rsc                                 ...      ...

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand
```

`/ssr` — `ƒ` (Dynamic), всё остальное — `○` (Static). Это и есть подтверждение режимов.

---

## Что увидеть в каждом режиме

**CSR (`/csr`)**
1. Открой DevTools → Network → выключи JS (или дроссель до Slow 3G).
2. Перезагрузи — карточек нет, только плашка. Включи JS — появляются.
3. В Network найди запрос документа `/csr` → Preview: в HTML карточек нет.

**SSR (`/ssr`)**
1. Просто обновляй F5 несколько раз. `SERVER RENDER` меняется каждый раз.
2. В Preview HTML уже содержит все карточки — SEO-friendly.

**SSG (`/ssg`)**
1. После `npm run build && npm run start` обнови страницу. `SERVER RENDER` не меняется ни через секунду, ни через час.
2. Сам HTML собран один раз — самый быстрый ответ от сервера.

**ISR (`/isr`)**
1. Обнови быстро — время одно. Подожди 30 секунд, обнови — изменилось.
2. Первый посетитель после истечения revalidate получит старую версию, а в фоне сгенерится новая для следующих.

**RSC (`/rsc`)**
1. По поведению как SSG. Но представь, что в `app/api/revalidate/route.ts` есть эндпоинт, вызывающий `revalidateTag('characters')` — тогда кэш сбросится по запросу (полезно для CMS-вебхуков).

---

## Краткий гайд: какой режим выбирать

- **CSR** — закрытые админки, дашборды, всё за логином. SEO не важен, важна интерактивность. *Минус: плохой first paint.*
- **SSR** — персонализированный контент (личный кабинет, рекомендации), курс валют, любые данные, которые ДОЛЖНЫ быть свежими. *Минус: сервер делает работу на каждый запрос.*
- **SSG** — блоги, документация, лендинги. Контент редко меняется. *Минус: нужно пересобирать сайт при изменении.*
- **ISR** — каталоги, статьи с комментариями, новости. Свежесть в районе минут устраивает. *Лучшее из двух миров.*
- **RSC с тегами** — современный подход. По умолчанию как SSG, но мгновенно сбрасывается по событию (новая запись в CMS → вебхук → `revalidateTag`).

Реальный продакшн обычно **смешивает режимы**: лендинг и блог — SSG, каталог — ISR, корзина и личный кабинет — SSR или CSR.

---

## Дальнейшие эксперименты

Когда разберёшься с базой, попробуй:

1. **Streaming + Suspense** — оберни `<CharacterGrid>` в `<Suspense fallback={...}>` и добавь искусственную задержку в fetch — увидишь, как страница появляется по частям.
2. **Server Actions** — кнопка «обновить» на странице `/rsc`, которая вызывает `revalidateTag('characters')`.
3. **`loading.tsx`** в любой папке маршрута — Next автоматически покажет его, пока серверный компонент рендерится.
4. **Параллельные fetch** — запроси персонажей и эпизоды одновременно через `Promise.all`.

Удачи в исследовании 🛸
