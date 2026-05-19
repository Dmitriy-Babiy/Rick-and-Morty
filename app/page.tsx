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
          <Link key={m.href} href={m.href} prefetch={false} className="home-card">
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
