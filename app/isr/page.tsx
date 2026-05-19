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
