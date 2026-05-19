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
