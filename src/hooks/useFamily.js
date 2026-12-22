import { useCallback, useEffect, useState } from 'react';
import { api, errorMessage } from '../services/api';

/** Pessoas da árvore. Toda escrita devolve a lista já atualizada pelo servidor. */
export function useFamily() {
  const [members, setMembers] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setStatus('loading');
    api.listMembers()
      .then((list) => {
        setMembers(list);
        setStatus('ready');
      })
      .catch((failure) => {
        setError(errorMessage(failure));
        setStatus('failed');
      });
  }, []);

  useEffect(load, [load]);

  const apply = async (request) => {
    const result = await request;
    setMembers(result.members);
    return result.id;
  };

  return {
    members,
    status,
    error,
    reload: load,
    create: (body) => apply(api.createMember(body)),
    update: (id, body) => apply(api.updateMember(id, body)),
    remove: (id) => apply(api.deleteMember(id)),
    link: (id, body) => apply(api.link(id, body)),
    unlink: (id, targetId) => apply(api.unlink(id, targetId)),
  };
}
