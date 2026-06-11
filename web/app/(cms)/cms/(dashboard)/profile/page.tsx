import { redirect } from 'next/navigation';
import { BadgeCheck, Mail, Shield, UserCircle2 } from 'lucide-react';
import { getCurrentUser } from '@/cms/auth/current-user';
import ProfilePasswordForm from '@/web/components/cms/ProfilePasswordForm';

function formatRole(role: 'CLIENT' | 'SEO') {
  return role === 'SEO' ? 'SEO' : 'Cliente';
}

export default async function ProfilePage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/cms/login');
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Perfil de usuario</h1>
        <p className="text-muted-foreground">
          Consulta tu identidad dentro del CMS y gestiona tus credenciales de acceso.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="rounded-2xl border bg-card text-card-foreground shadow-sm overflow-hidden">
          <div className="border-b bg-muted/30 px-6 py-5 flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <UserCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-xl font-semibold">{user.name}</h2>
              <p className="text-sm text-muted-foreground">Cuenta autenticada en esta sesión.</p>
            </div>
          </div>

          <div className="p-6 space-y-4">
            <div className="rounded-xl border bg-muted/25 p-4">
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <Mail className="w-4 h-4" />
                <span>Email</span>
              </div>
              <p className="mt-2 text-base font-medium">{user.email}</p>
            </div>

            <div className="rounded-xl border bg-muted/25 p-4">
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <Shield className="w-4 h-4" />
                <span>Rol</span>
              </div>
              <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
                <BadgeCheck className="w-4 h-4" />
                {formatRole(user.role)}
              </div>
            </div>

            <div className="rounded-xl border bg-muted/25 p-4 text-sm text-muted-foreground">
              Tu perfil hereda permisos según el rol asignado en la base de datos. Esta fase permite
              gestionar credenciales sin depender del CLI.
            </div>
          </div>
        </div>

        <ProfilePasswordForm />
      </div>
    </div>
  );
}
