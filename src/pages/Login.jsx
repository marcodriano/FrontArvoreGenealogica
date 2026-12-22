import { Suspense, lazy, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import Field, { FormError } from '../components/Field';
import { SlowServerNote } from '../components/WakingUp';
import { useAuth } from '../context/auth';
import { api, errorMessage } from '../services/api';
import { SAMPLE_FAMILY, SAMPLE_FOCUS } from './sampleFamily';

const FamilyTree = lazy(() => import('../components/tree/FamilyTree'));

const COPY = {
  login: { title: 'Entre na sua árvore', submit: 'Entrar', question: 'Ainda não tem conta?', change: 'Criar conta' },
  register: { title: 'Crie sua conta', submit: 'Criar conta', question: 'Já tem conta?', change: 'Entrar' },
};

export default function Login() {
  const auth = useAuth();
  const [mode, setMode] = useState('login');
  const [failure, setFailure] = useState('');
  const [pending, setPending] = useState(false);
  const { register, handleSubmit, clearErrors, formState: { errors } } = useForm();
  const [isWide] = useState(() => window.matchMedia('(min-width: 1024px)').matches);
  const isNew = mode === 'register';
  const copy = COPY[mode];

  // Acorda o servidor enquanto a pessoa ainda está lendo a tela.
  useEffect(() => {
    api.wake();
  }, []);

  const run = async (action) => {
    setFailure('');
    setPending(true);
    try {
      await action();
    } catch (error) {
      setFailure(errorMessage(error));
      setPending(false);
    }
  };

  return (
    <div className="grid min-h-full lg:grid-cols-[1fr_28rem]">
      <div aria-hidden className="relative hidden lg:block">
        <div className="absolute inset-0" inert="">
          {isWide && (
            <Suspense>
              <FamilyTree members={SAMPLE_FAMILY} focusId={SAMPLE_FOCUS} interactive={false} />
            </Suspense>
          )}
        </div>
      </div>

      <main className="flex flex-col justify-center gap-6 bg-white p-6 sm:p-10">
        <div className="flex items-center gap-3">
          <img src="/tree.svg" alt="" className="h-14" />
          <p className="font-display text-3xl font-semibold leading-none tracking-tight">Árvore<br />Genealógica</p>
        </div>

        <div className="grid gap-2">
          <button type="button" className="button-accent min-h-12 text-lg" disabled={pending} onClick={() => run(auth.enterAsGuest)}>
            Entrar como visitante
          </button>
          <p className="text-sm text-musgo">Explore e edite uma família fictícia, sem criar conta.</p>
        </div>

        <form
          noValidate
          className="grid gap-4 border-t border-mata/15 pt-6"
          onSubmit={handleSubmit(({ name, email, password }) =>
            run(() => (isNew ? auth.register({ name, email, password }) : auth.login({ email, password }))))}
        >
          <h1 className="text-2xl">{copy.title}</h1>
          {isNew && (
            <Field label="Nome" error={errors.name?.message}>
              <input autoComplete="name" maxLength={120} {...register('name', { validate: (value) => !isNew || Boolean(value?.trim()) || 'Escreva seu nome' })} />
            </Field>
          )}
          <Field label="E-mail" error={errors.email?.message}>
            <input type="email" autoComplete="email" {...register('email', { required: 'Escreva seu e-mail' })} />
          </Field>
          <Field label="Senha" hint={isNew ? 'Pelo menos 8 caracteres' : undefined} error={errors.password?.message}>
            <input
              type="password"
              autoComplete={isNew ? 'new-password' : 'current-password'}
              {...register('password', {
                required: 'Escreva sua senha',
                validate: (value) => !isNew || value.length >= 8 || 'Use pelo menos 8 caracteres',
              })}
            />
          </Field>
          <FormError message={failure} />
          <button type="submit" className="button-primary" disabled={pending}>{copy.submit}</button>
          <SlowServerNote pending={pending} />
        </form>

        <p>
          {copy.question}{' '}
          <button
            type="button"
            className="min-h-11 font-semibold text-jenipapo underline"
            onClick={() => {
              setMode(isNew ? 'login' : 'register');
              setFailure('');
              clearErrors();
            }}
          >
            {copy.change}
          </button>
        </p>
      </main>
    </div>
  );
}
