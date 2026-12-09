import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SesionService } from './sesion.service';
import { mensajeHttp } from './mensaje-http';

// T10 · /taller10/ingreso con Reactive Forms (R2).
// Usuario obligatorio; clave obligatoria de 6 o más caracteres (C2).
// expiresInMins permite probar el vencimiento del token con 1 minuto (C9).
@Component({
  selector: 'app-ingreso',
  imports: [ReactiveFormsModule],
  template: `
    <form class="ingreso" [formGroup]="form" (ngSubmit)="ingresar()">
      <h2>Ingreso</h2>

      @if (sesion.motivo(); as motivo) {
        <p class="aviso" role="alert">Sesión cerrada: {{ motivo }}</p>
      }
      @if (error(); as e) {
        <p class="aviso" role="alert">{{ e }}</p>
      }

      <label>
        Usuario
        <input formControlName="username" autocomplete="username" />
      </label>
      @if (form.controls.username.touched && form.controls.username.hasError('required')) {
        <small>El usuario es obligatorio.</small>
      }

      <label>
        Clave
        <input formControlName="password" type="password" autocomplete="current-password" />
      </label>
      @if (form.controls.password.touched && form.controls.password.hasError('required')) {
        <small>La clave es obligatoria.</small>
      } @else if (form.controls.password.hasError('minlength')) {
        <small>La clave debe tener 6 o más caracteres.</small>
      }

      <label>
        Duración del token (minutos)
        <input formControlName="expiresInMins" type="number" min="1" max="1440" />
      </label>
      @if (form.controls.expiresInMins.invalid) {
        <small>Entre 1 y 1440 minutos.</small>
      }

      <button type="submit" [disabled]="form.invalid || enviando()">
        {{ enviando() ? 'Ingresando…' : 'Ingresar' }}
      </button>
      <p class="pista">Prueba: emilys / emilyspass · michaelw / michaelwpass</p>
    </form>
  `,
  styles: `
    .ingreso { display: flex; flex-direction: column; gap: .4rem; max-width: 22rem; margin: 0 auto; background: #fff; border: 1px solid #e2e8f0; border-radius: .6rem; padding: 1.4rem; }
    h2 { font-size: 1.2rem; font-weight: 800; margin-bottom: .4rem; }
    label { display: flex; flex-direction: column; gap: .2rem; font-size: .85rem; font-weight: 600; color: #334155; margin-top: .3rem; }
    input { border: 1px solid #cbd5e1; border-radius: .3rem; padding: .4rem .6rem; font-size: .95rem; font-weight: 400; }
    small { color: #b91c1c; font-size: .75rem; }
    .aviso { background: #fee2e2; color: #991b1b; border-radius: .4rem; padding: .5rem .8rem; font-size: .9rem; }
    button { margin-top: .8rem; border: 1px solid #1e293b; background: #1e293b; color: #fff; border-radius: .3rem; padding: .5rem; font-weight: 700; }
    button:disabled { opacity: .5; }
    .pista { font-size: .75rem; color: #64748b; text-align: center; }
  `,
})
export class Ingreso {
  protected readonly sesion = inject(SesionService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  private readonly ruta = inject(ActivatedRoute);

  protected readonly enviando = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    username: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(6)]],
    expiresInMins: [60, [Validators.required, Validators.min(1), Validators.max(1440)]],
  });

  protected ingresar(): void {
    if (this.form.invalid) return;
    this.enviando.set(true);
    this.error.set(null);
    this.sesion.iniciar(this.form.getRawValue()).subscribe({
      next: () => {
        this.enviando.set(false);
        this.router.navigateByUrl(this.destino());
      },
      error: (e: unknown) => {
        // C3: el 400 muestra "Invalid credentials" y se queda en el ingreso.
        this.error.set(mensajeHttp(e));
        this.enviando.set(false);
      },
    });
  }

  // Solo se acepta volver a una ruta de esta sección (nada de redirecciones externas).
  private destino(): string {
    const v = this.ruta.snapshot.queryParamMap.get('volver');
    return v && v.startsWith('/taller10/') && !v.startsWith('/taller10/ingreso')
      ? v
      : '/taller10/inventario';
  }
}
