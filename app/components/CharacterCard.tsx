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
