import { useEffect, useRef } from 'react';
import { FaList, FaSearch, FaSitemap, FaUserPlus } from 'react-icons/fa';

const VIEWS = [
  { value: 'tree', label: 'Árvore', Icon: FaSitemap },
  { value: 'list', label: 'Lista', Icon: FaList },
];

function AccountMenu({ user, onLogout, onDeleteAccount }) {
  const ref = useRef(null);
  useEffect(() => {
    const closeOutside = (event) => {
      if (!ref.current.contains(event.target)) ref.current.open = false;
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, []);

  return (
    <details ref={ref} className="relative">
      <summary className="flex min-h-11 list-none items-center rounded-md px-3 font-semibold hover:bg-white/10">
        <span className="max-w-32 truncate">{user.name}</span>
      </summary>
      <div className="absolute right-0 z-30 mt-1 w-60 rounded-md bg-white p-2 text-mata shadow-xl">
        {user.email && <p className="truncate px-3 py-2 text-sm text-musgo">{user.email}</p>}
        <button type="button" onClick={onLogout} className="min-h-11 w-full rounded px-3 text-left hover:bg-ar">Sair</button>
        {!user.isGuest && (
          <button type="button" onClick={onDeleteAccount} className="min-h-11 w-full rounded px-3 text-left text-urucum hover:bg-ar">
            Excluir conta e árvore
          </button>
        )}
      </div>
    </details>
  );
}

export default function TopBar({ user, view, onView, search, onSearch, onSearchSubmit, onAddPerson, onLogout, onDeleteAccount }) {
  return (
    <header className="z-30 flex flex-wrap items-center gap-x-3 gap-y-2 bg-mata px-3 py-2 text-white md:px-5">
      <div className="flex items-center gap-2">
        <img src="/tree.svg" alt="" className="h-9" />
        <h1 className="text-xl max-sm:sr-only">Árvore Genealógica</h1>
      </div>

      <form
        role="search"
        className="relative order-last w-full sm:order-none sm:ml-auto sm:w-60"
        onSubmit={(event) => {
          event.preventDefault();
          onSearchSubmit();
        }}
      >
        <FaSearch aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-musgo" />
        <input
          type="search"
          aria-label="Buscar pessoa"
          placeholder="Buscar pessoa"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          className="min-h-11 w-full rounded-md bg-white pl-9 pr-3 text-mata placeholder:text-mata/60"
        />
      </form>

      <div role="group" aria-label="Modo de exibição" className="flex rounded-md bg-white/10 p-1 max-sm:ml-auto">
        {VIEWS.map(({ value, label, Icon }) => (
          <button
            key={value}
            type="button"
            aria-pressed={view === value}
            onClick={() => onView(value)}
            className="flex min-h-9 items-center gap-2 rounded px-3 font-semibold aria-pressed:bg-white aria-pressed:text-mata"
          >
            <Icon aria-hidden /> <span className="max-lg:sr-only">{label}</span>
          </button>
        ))}
      </div>

      <button type="button" onClick={onAddPerson} className="button-accent max-lg:px-3">
        <FaUserPlus aria-hidden /> <span className="max-lg:sr-only">Nova pessoa</span>
      </button>
      <AccountMenu user={user} onLogout={onLogout} onDeleteAccount={onDeleteAccount} />
    </header>
  );
}
