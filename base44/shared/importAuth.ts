/**
 * Única puerta de la importación histórica.
 *
 * La identidad llega desde `base44.auth.me()`, que resuelve el token de sesión
 * emitido y verificado por la plataforma Base44. Nada de lo que envía el cliente
 * (cuerpo, encabezados, query string) participa en esta decisión: esta función
 * solo recibe el usuario que devolvió el servidor.
 */

export type ImportAuthUser = { id?: string | null; role?: string | null } | null | undefined;

export type ImportAuthDecision =
  | { ok: true; role: 'admin' }
  | { ok: false; status: 401; error: string }
  | { ok: false; status: 403; error: string };

export function decidirImportacion(user: ImportAuthUser): ImportAuthDecision {
  if (!user || !user.id) {
    return {
      ok: false,
      status: 401,
      error: 'No autenticado. Inicia sesión como administrador de la app.',
    };
  }

  if (user.role !== 'admin') {
    return {
      ok: false,
      status: 403,
      error: 'No autorizado. La importación histórica solo puede ejecutarla un administrador de la app.',
    };
  }

  return { ok: true, role: 'admin' };
}