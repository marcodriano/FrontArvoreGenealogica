import { useCallback, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import ConfirmDialog from '../components/ConfirmDialog';
import PeopleList from '../components/PeopleList';
import PersonDialog from '../components/PersonDialog';
import PersonPanel from '../components/PersonPanel';
import RelativeDialog from '../components/RelativeDialog';
import TopBar from '../components/TopBar';
import WakingUp from '../components/WakingUp';
import FamilyTree from '../components/tree/FamilyTree';
import { useAuth } from '../context/auth';
import { useFamily } from '../hooks/useFamily';
import { indexById } from '../lib/family';
import { kinship } from '../lib/kinship';
import { api, errorMessage } from '../services/api';

const normalize = (text) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();

export default function Home() {
  const { user, setUser, logout } = useAuth();
  const family = useFamily();
  const { members } = family;
  const [view, setView] = useState('tree');
  const [selectedId, setSelectedId] = useState(null);
  // Objeto novo a cada pedido, para a câmera voltar à mesma pessoa se preciso.
  const [target, setTarget] = useState(null);
  const [search, setSearch] = useState('');
  const [dialog, setDialog] = useState(null);

  const byId = useMemo(() => indexById(members), [members]);
  const focusId = byId.has(user.focusMember) ? user.focusMember : members[0]?.id;
  const selected = byId.get(selectedId);
  const labels = useMemo(
    () => new Map(members.map((member) => [member.id, kinship(focusId, member.id, byId)])),
    [members, focusId, byId],
  );

  const query = normalize(search);
  const matches = useMemo(
    () => (query ? new Set(members.filter((member) => normalize(member.name).includes(query)).map((member) => member.id)) : null),
    [members, query],
  );

  const goTo = useCallback((id) => {
    setSelectedId(id);
    setTarget({ id });
  }, []);
  const openAdd = useCallback((personId, relation) => setDialog({ kind: 'relative', personId, relation }), []);
  const closeDialog = () => setDialog(null);

  /** Executa a ação do diálogo; se falhar, o próprio diálogo mostra o motivo. */
  const finish = async (request, message) => {
    const id = await request;
    closeDialog();
    toast.success(message);
    return id;
  };

  const makeFocus = async () => {
    try {
      setUser(await api.setFocus(selectedId));
      toast.success(`Parentescos calculados a partir de ${selected.name}`);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  if (family.status !== 'ready') {
    return <WakingUp error={family.status === 'failed' ? family.error : ''} onRetry={family.reload} onLeave={logout} />;
  }

  return (
    <div className="flex h-dvh flex-col">
      <TopBar
        user={user}
        view={view}
        onView={setView}
        search={search}
        onSearch={setSearch}
        onSearchSubmit={() => {
          const [first] = matches ?? [];
          if (first) goTo(first);
          else if (query) toast('Ninguém com esse nome na árvore.');
        }}
        onAddPerson={() => setDialog({ kind: 'create' })}
        onLogout={logout}
        onDeleteAccount={() => setDialog({ kind: 'deleteAccount' })}
      />
      {user.isGuest && (
        <p className="bg-folha px-4 py-2 text-sm">
          Você está em uma família fictícia. Mude o que quiser: esta cópia é só sua e some em 24 horas.
        </p>
      )}

      <div className="relative flex min-h-0 grow">
        <main className="min-w-0 grow">
          {members.length === 0 && (
            <div className="grid h-full place-content-center justify-items-center gap-4 p-6 text-center">
              <img src="/tree.svg" alt="" className="h-28" />
              <h2 className="text-3xl">Comece por você</h2>
              <p className="max-w-sm">Adicione a primeira pessoa. Depois, a partir dela, vá incluindo pais, irmãos, cônjuges e filhos.</p>
              <button type="button" className="button-accent" onClick={() => setDialog({ kind: 'create' })}>Adicionar primeira pessoa</button>
            </div>
          )}
          {members.length > 0 && view === 'tree' && (
            <FamilyTree
              members={members}
              focusId={focusId}
              selectedId={selectedId}
              target={target}
              matches={matches}
              onSelect={setSelectedId}
              onAdd={openAdd}
            />
          )}
          {members.length > 0 && view === 'list' && (
            <PeopleList
              members={matches ? members.filter((member) => matches.has(member.id)) : members}
              labels={labels}
              selectedId={selectedId}
              onSelect={goTo}
            />
          )}
        </main>

        {selected && (
          <PersonPanel
            person={selected}
            members={members}
            label={labels.get(selectedId)}
            isFocus={selectedId === focusId}
            onAdd={openAdd}
            onSelect={goTo}
            onEdit={() => setDialog({ kind: 'edit' })}
            onDelete={() => setDialog({ kind: 'delete' })}
            onUnlink={(other) => setDialog({ kind: 'unlink', other })}
            onFocus={makeFocus}
            onClose={() => setSelectedId(null)}
          />
        )}
      </div>

      {dialog?.kind === 'create' && (
        <PersonDialog
          title={members.length === 0 ? 'Adicionar primeira pessoa' : 'Nova pessoa'}
          onClose={closeDialog}
          onSave={async (body) => goTo(await finish(family.create(body), `${body.name} entrou na árvore`))}
        />
      )}
      {dialog?.kind === 'relative' && (
        <RelativeDialog
          person={byId.get(dialog.personId)}
          relation={dialog.relation}
          members={members}
          onClose={closeDialog}
          onCreate={async (body) => goTo(await finish(family.create(body), `${body.name} entrou na árvore`))}
          onLink={(id, body) => finish(family.link(id, body), 'Vínculo criado')}
        />
      )}
      {dialog?.kind === 'edit' && selected && (
        <PersonDialog
          title={`Editar ${selected.name}`}
          person={selected}
          onClose={closeDialog}
          onSave={(body) => finish(family.update(selectedId, body), 'Alterações salvas')}
        />
      )}
      {dialog?.kind === 'delete' && selected && (
        <ConfirmDialog
          title={`Excluir ${selected.name}?`}
          action="Excluir"
          onClose={closeDialog}
          onConfirm={() => finish(family.remove(selectedId), `${selected.name} saiu da árvore`)}
        >
          Os dados e os vínculos desta pessoa serão apagados. Os parentes continuam na árvore. Não dá para desfazer.
        </ConfirmDialog>
      )}
      {dialog?.kind === 'unlink' && selected && (
        <ConfirmDialog
          title="Desfazer vínculo?"
          action="Desfazer vínculo"
          onClose={closeDialog}
          onConfirm={() => finish(family.unlink(selectedId, dialog.other.id), 'Vínculo desfeito')}
        >
          {selected.name} e {dialog.other.name} deixam de estar ligados. As duas pessoas continuam na árvore.
        </ConfirmDialog>
      )}
      {dialog?.kind === 'deleteAccount' && (
        <ConfirmDialog
          title="Excluir conta e árvore?"
          action="Excluir tudo"
          askPassword
          onClose={closeDialog}
          onConfirm={async (password) => {
            await api.deleteAccount(password);
            logout();
            toast.success('Conta e árvore excluídas');
          }}
        >
          Sua conta e todas as {members.length} pessoas da árvore serão apagadas. Não dá para desfazer.
        </ConfirmDialog>
      )}
    </div>
  );
}
