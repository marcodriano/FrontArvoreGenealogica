import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { FAMILY } from '../test/family';
import RelativeDialog from './RelativeDialog';

function open(personId, relation, handlers = {}) {
  const props = { onCreate: vi.fn(), onLink: vi.fn(), onClose: vi.fn(), ...handlers };
  render(
    <RelativeDialog person={FAMILY.find((p) => p.id === personId)} relation={relation} members={FAMILY} {...props} />,
  );
  return { ...props, user: userEvent.setup() };
}

describe('adicionar parente', () => {
  it('cria um filho já ligado aos dois pais', async () => {
    const { onCreate, user } = open('marina', 'child');
    await user.type(screen.getByLabelText('Nome'), 'Bento');
    await user.type(screen.getByLabelText('Nascimento'), '27/08/2016');
    await user.click(screen.getByRole('button', { name: 'Adicionar' }));
    expect(onCreate).toHaveBeenCalledWith(expect.objectContaining({
      name: 'Bento',
      birthDate: '2016-08-27',
      link: { memberId: 'marina', relation: 'child', type: 'biologica', otherParentId: 'tomas' },
    }));
  });

  it('cria meio-irmão ao desmarcar um dos pais', async () => {
    const { onCreate, user } = open('marina', 'sibling');
    await user.type(screen.getByLabelText('Nome'), 'Lia');
    await user.click(screen.getByLabelText('helena'));
    await user.click(screen.getByRole('button', { name: 'Adicionar' }));
    expect(onCreate.mock.calls[0][0].link).toEqual({ memberId: 'marina', relation: 'sibling', parentIds: ['antonio'] });
  });

  it('liga alguém que já está na árvore', async () => {
    const { onLink, user } = open('raul', 'partner');
    await user.click(screen.getByLabelText('Já está na árvore'));
    await user.selectOptions(screen.getByLabelText('Quem é cônjuge de raul?'), 'solto');
    await user.click(screen.getByRole('button', { name: 'Adicionar' }));
    expect(onLink).toHaveBeenCalledWith('raul', { relation: 'partner', targetId: 'solto' });
  });

  it('não envia com nome vazio ou data inválida', async () => {
    const { onCreate, user } = open('marina', 'parent');
    await user.type(screen.getByLabelText('Nascimento'), '31/02/1950');
    await user.click(screen.getByRole('button', { name: 'Adicionar' }));
    expect(await screen.findByText('Escreva o nome')).toBeInTheDocument();
    expect(screen.getByText(/Use 1950/)).toBeInTheDocument();
    expect(onCreate).not.toHaveBeenCalled();
  });

  it('mostra o motivo quando o servidor recusa', async () => {
    const refusal = { response: { data: { message: 'X precisa ter nascido antes de Y.' } } };
    const { user } = open('marina', 'parent', { onCreate: vi.fn().mockRejectedValue(refusal) });
    await user.type(screen.getByLabelText('Nome'), 'X');
    await user.click(screen.getByRole('button', { name: 'Adicionar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('nascido antes');
  });

  it('explica por que não dá para adicionar irmãos sem pais', () => {
    open('solto', 'sibling');
    expect(screen.getByText(/Irmãos se ligam pelos pais/)).toBeInTheDocument();
  });
});
