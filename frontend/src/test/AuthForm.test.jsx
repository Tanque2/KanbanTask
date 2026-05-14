import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthForm } from '@/components/AuthForm';

function renderForm(mode = 'register') {
  const onSubmit = vi.fn().mockResolvedValue(undefined);
  render(
    <MemoryRouter>
      <AuthForm mode={mode} onSubmit={onSubmit} />
    </MemoryRouter>,
  );
  return { onSubmit };
}

describe('AuthForm', () => {
  it('muestra el título de registro', () => {
    renderForm('register');
    expect(screen.getByRole('heading', { name: /crear cuenta/i })).toBeInTheDocument();
  });

  it('valida que la contraseña tenga al menos 8 caracteres en registro', async () => {
    const user = userEvent.setup();
    const { onSubmit } = renderForm('register');

    await user.type(screen.getByLabelText(/email/i), 'ana@example.com');
    await user.type(screen.getByLabelText(/contraseña/i), '1234');
    await user.click(screen.getByRole('button', { name: /registrarme/i }));

    expect(await screen.findByText(/mínimo 8 caracteres/i)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('envía el formulario cuando los datos son válidos', async () => {
    const user = userEvent.setup();
    const { onSubmit } = renderForm('register');

    await user.type(screen.getByLabelText(/email/i), 'ana@example.com');
    await user.type(screen.getByLabelText(/contraseña/i), 'password123');
    await user.click(screen.getByRole('button', { name: /registrarme/i }));

    expect(onSubmit).toHaveBeenCalledWith('ana@example.com', 'password123');
  });
});
