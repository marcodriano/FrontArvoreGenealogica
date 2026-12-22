import { useSlow } from '../hooks/useSlow';

export function SlowServerNote({ pending }) {
  const slow = useSlow(pending);
  return (
    <p role="status" className="text-sm text-musgo">
      {slow && 'O servidor gratuito adormece quando ninguém usa. Acordar pode levar até um minuto.'}
    </p>
  );
}

/** Tela cheia enquanto a sessão ou a árvore carrega, com saída se der errado. */
export default function WakingUp({ error, onRetry, onLeave }) {
  return (
    <main className="grid h-full place-content-center justify-items-center gap-4 p-6 text-center">
      <img src="/tree.svg" alt="" className="h-20" />
      {error ? (
        <>
          <h1 className="text-2xl">A árvore não carregou</h1>
          <p className="max-w-sm">{error}</p>
          <div className="flex gap-2">
            <button type="button" className="button-primary" onClick={onRetry}>Tentar de novo</button>
            <button type="button" className="button-quiet" onClick={onLeave}>Sair</button>
          </div>
        </>
      ) : (
        <>
          <h1 className="text-2xl">Carregando sua árvore</h1>
          <SlowServerNote pending />
        </>
      )}
    </main>
  );
}
