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
