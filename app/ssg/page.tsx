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
