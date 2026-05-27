'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { loginInputSchema } from '@leia/shared';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = loginInputSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Datos inválidos');
      return;
    }

    setLoading(true);
    const res = await signIn('credentials', {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });
    setLoading(false);

    if (res?.error) {
      setError('Credenciales inválidas');
      return;
    }
    router.push('/dashboard');
    router.refresh();
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        padding: 24,
      }}
    >
      <form onSubmit={handleSubmit} className="card" style={{ width: 380 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 4 }}>LeIA</h1>
        <p className="muted" style={{ marginBottom: 24 }}>
          Inicia sesión para continuar
        </p>

        <label style={{ display: 'block', marginBottom: 12 }}>
          <span className="dim" style={{ fontSize: 12, display: 'block', marginBottom: 6 }}>
            Email
          </span>
          <input
            className="input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </label>

        <label style={{ display: 'block', marginBottom: 16 }}>
          <span className="dim" style={{ fontSize: 12, display: 'block', marginBottom: 6 }}>
            Contraseña
          </span>
          <input
            className="input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>

        {error && (
          <p className="error" style={{ fontSize: 13, marginBottom: 12 }}>
            {error}
          </p>
        )}

        <button type="submit" className="btn" style={{ width: '100%' }} disabled={loading}>
          {loading ? 'Entrando…' : 'Entrar'}
        </button>

        <p className="dim" style={{ fontSize: 12, textAlign: 'center', marginTop: 16 }}>
          ¿Sin cuenta? Crea una desde el API: <code>POST /auth/signup</code>
        </p>
      </form>
    </div>
  );
}
