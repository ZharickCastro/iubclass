import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Observable, map, tap } from 'rxjs';
import { Credenciales, RespuestaLogin, Sesion, URL_LOGIN, Usuario } from './sesion';

const CLAVE_STORAGE = 't10.sesion';

// T10 · Servicio de sesión (R1).
// 1. Una signal privada guarda la sesión; afuera solo se ven computed de lectura.
// 2. iniciar() hace el POST /auth/login y guarda la sesión en la signal y en localStorage.
//    cerrar() la borra de los dos lugares.
@Injectable({ providedIn: 'root' })
export class SesionService {
  private readonly http = inject(HttpClient);
  // Con SSR el código también corre en Node, donde no hay localStorage.
  private readonly enNavegador = isPlatformBrowser(inject(PLATFORM_ID));

  // F5 (C6): la sesión se recupera de localStorage al crear el servicio.
  private readonly sesion = signal<Sesion | null>(this.leer());
  // Mensaje del servidor que explica por qué se cerró la sesión (C9).
  private readonly motivoCierre = signal<string | null>(null);

  readonly usuario = computed<Usuario | null>(() => this.sesion()?.usuario ?? null);
  readonly token = computed<string | null>(() => this.sesion()?.accessToken ?? null);
  readonly estaAutenticado = computed(() => this.token() !== null);
  readonly nombre = computed(() => {
    const u = this.usuario();
    return u ? `${u.firstName} ${u.lastName}` : '';
  });
  readonly motivo = this.motivoCierre.asReadonly();

  iniciar(credenciales: Credenciales): Observable<Usuario> {
    return this.http.post<RespuestaLogin>(URL_LOGIN, credenciales).pipe(
      map((r): Sesion => ({
        usuario: {
          id: r.id,
          username: r.username,
          firstName: r.firstName,
          lastName: r.lastName,
          image: r.image,
        },
        accessToken: r.accessToken,
      })),
      tap((s) => {
        this.sesion.set(s);
        this.motivoCierre.set(null);
        if (this.enNavegador) localStorage.setItem(CLAVE_STORAGE, JSON.stringify(s));
      }),
      map((s) => s.usuario),
    );
  }

  cerrar(motivo: string | null = null): void {
    this.sesion.set(null);
    this.motivoCierre.set(motivo);
    if (this.enNavegador) localStorage.removeItem(CLAVE_STORAGE);
  }

  private leer(): Sesion | null {
    if (!this.enNavegador) return null;
    try {
      const guardada = localStorage.getItem(CLAVE_STORAGE);
      return guardada ? (JSON.parse(guardada) as Sesion) : null;
    } catch {
      localStorage.removeItem(CLAVE_STORAGE);
      return null;
    }
  }
}
