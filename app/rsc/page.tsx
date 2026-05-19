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
