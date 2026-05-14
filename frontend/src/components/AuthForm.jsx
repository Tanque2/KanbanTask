import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LayoutGrid } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AuthForm({ mode, onSubmit }) {
  const isRegister = mode === 'register';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState({ email: false, password: false });
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);

  const emailError = !email ? 'El email es obligatorio' : !EMAIL_RE.test(email) ? 'Introduce un email válido' : null;
  const passwordError = !password
    ? 'La contraseña es obligatoria'
    : isRegister && password.length < 8
      ? 'Mínimo 8 caracteres'
      : null;
  const formInvalid = Boolean(emailError || passwordError);

  async function handleSubmit(e) {
    e.preventDefault();
    setTouched({ email: true, password: true });
    setServerError(null);
    if (formInvalid) return;
    setSubmitting(true);
    try {
      await onSubmit(email.trim(), password);
    } catch (err) {
      setServerError(err);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-md rounded-lg border border-border bg-background p-8 shadow-soft">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary text-primary">
            <LayoutGrid className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold">{isRegister ? 'Crear cuenta' : 'Iniciar sesión'}</h1>
          <p className="text-sm text-muted-foreground">
            {isRegister ? 'Empieza a organizar tus tareas en minutos.' : 'Accede a tu tablero Kanban.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="space-y-1">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, email: true }))}
              aria-invalid={Boolean(touched.email && emailError)}
              aria-describedby="email-error"
            />
            {touched.email && emailError && (
              <p id="email-error" className="text-xs text-destructive">{emailError}</p>
            )}
          </div>

          <div className="space-y-1">
            <Label htmlFor="password">Contraseña</Label>
            <Input
              id="password"
              type="password"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, password: true }))}
              aria-invalid={Boolean(touched.password && passwordError)}
              aria-describedby="password-error"
            />
            {touched.password && passwordError && (
              <p id="password-error" className="text-xs text-destructive">{passwordError}</p>
            )}
            {isRegister && !passwordError && (
              <p className="text-xs text-muted-foreground">Usa al menos 8 caracteres.</p>
            )}
          </div>

          {serverError && <p className="text-sm text-destructive">{String(serverError)}</p>}

          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? 'Procesando…' : isRegister ? 'Registrarme' : 'Entrar'}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          {isRegister ? (
            <>¿Ya tienes cuenta? <Link to="/login" className="text-primary underline">Inicia sesión</Link></>
          ) : (
            <>¿No tienes cuenta? <Link to="/register" className="text-primary underline">Regístrate</Link></>
          )}
        </p>
      </div>
    </div>
  );
}
