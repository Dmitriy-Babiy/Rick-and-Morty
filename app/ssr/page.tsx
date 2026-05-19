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
