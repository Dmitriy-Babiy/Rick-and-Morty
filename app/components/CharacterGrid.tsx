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
