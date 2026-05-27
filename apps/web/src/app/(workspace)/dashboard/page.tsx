import { auth, signOut } from '@/lib/auth';
import { fetchHealth } from '@/lib/api';

export default async function DashboardPage() {
  const session = await auth();
  const health = await fetchHealth().catch(() => null);

  return (
    <main style={{ padding: 32, maxWidth: 960, margin: '0 auto' }}>
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 32,
        }}
      >
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800 }}>LeIA</h1>
          <p className="muted">
            Sesión: {session?.user?.email} · Workspace: {session?.user?.workspaceId}
          </p>
        </div>
        <form
          action={async () => {
            'use server';
            await signOut({ redirectTo: '/login' });
          }}
        >
          <button type="submit" className="btn" style={{ background: 'transparent', border: '1px solid var(--border)' }}>
            Salir
          </button>
        </form>
      </header>

      <section className="card" style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: 16, marginBottom: 12 }}>Estado del backend</h2>
        {health ? (
          <pre
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 12,
              background: 'var(--bg-elev)',
              padding: 16,
              borderRadius: 8,
              overflow: 'auto',
            }}
          >
            {JSON.stringify(health, null, 2)}
          </pre>
        ) : (
          <p className="error">No se pudo contactar el API. ¿Levantaste apps/api?</p>
        )}
      </section>

      <section className="card">
        <h2 style={{ fontSize: 16, marginBottom: 8 }}>Sprint 0 ✓</h2>
        <p className="muted">
          Auth, monorepo y schema están listos. Siguiente: portar el prototipo HTML a estos
          componentes y empezar Sprint 1.
        </p>
      </section>
    </main>
  );
}
