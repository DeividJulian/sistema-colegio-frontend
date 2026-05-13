import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DocenteService } from '../../services/entity.services';

@Component({
  selector: 'app-docente-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section class="p-8">
      <nav class="text-sm text-gray-400 mb-4 cursor-pointer" (click)="router.navigate(['/docentes'])">
        Dashboard <span class="mx-2">›</span> Docentes <span class="mx-2">›</span>
        <span class="text-gray-700 font-medium">{{ isEdit ? 'Editar' : 'Nuevo' }}</span>
      </nav>
      <h1 class="text-3xl font-bold text-gray-900 mb-2">{{ isEdit ? 'Editar Docente' : 'Nuevo Docente' }}</h1>
      <p class="text-gray-500 text-sm mb-8">Completa los datos del docente</p>

      <div *ngIf="success" class="mb-6 bg-green-50 border border-green-200 text-green-700 rounded-xl px-4 py-3 text-sm">{{ success }}</div>
      <div *ngIf="error" class="mb-6 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">{{ error }}</div>

      <div class="bg-white rounded-xl shadow-sm border border-gray-200 max-w-lg">
        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="p-8 space-y-6">
          <div>
            <label class="block text-sm font-semibold text-gray-900 mb-2">Cédula <span class="text-red-500">*</span></label>
            <input type="text" formControlName="cedula" placeholder="ej: 1234567890" inputmode="numeric"
              class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all"
              [class.border-red-500]="form.get('cedula')?.invalid && form.get('cedula')?.touched"
              [attr.disabled]="isEdit ? true : null" />
            <p *ngIf="form.get('cedula')?.invalid && form.get('cedula')?.touched" class="mt-1 text-xs text-red-600">Solo dígitos numéricos</p>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-900 mb-2">Nombre completo <span class="text-red-500">*</span></label>
            <input type="text" formControlName="nombre" placeholder="ej: Carlos Andrés Pérez"
              class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all"
              [class.border-red-500]="form.get('nombre')?.invalid && form.get('nombre')?.touched" />
            <p *ngIf="form.get('nombre')?.invalid && form.get('nombre')?.touched" class="mt-1 text-xs text-red-600">Mínimo 3 caracteres</p>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-900 mb-2">Correo electrónico <span class="text-red-500">*</span></label>
            <input type="email" formControlName="correo" placeholder="ej: carlos@colegio.edu.co"
              class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all"
              [class.border-red-500]="form.get('correo')?.invalid && form.get('correo')?.touched" />
            <p *ngIf="form.get('correo')?.invalid && form.get('correo')?.touched" class="mt-1 text-xs text-red-600">Correo inválido</p>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-900 mb-2">Teléfono <span class="text-red-500">*</span></label>
            <input type="tel" formControlName="telefono" placeholder="ej: 3001239967"
              class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all"
              [class.border-red-500]="form.get('telefono')?.invalid && form.get('telefono')?.touched" />
            <p *ngIf="form.get('telefono')?.invalid && form.get('telefono')?.touched" class="mt-1 text-xs text-red-600">Exactamente 10 dígitos</p>
          </div>
          <div class="flex gap-4 pt-2">
            <button type="submit" [disabled]="form.invalid || loading"
              class="flex-1 bg-slate-900 hover:bg-slate-700 disabled:bg-gray-400 text-white font-semibold py-2.5 rounded-lg transition-colors">
              {{ loading ? 'Guardando...' : (isEdit ? 'Guardar Cambios' : 'Crear Docente') }}
            </button>
            <button type="button" (click)="router.navigate(['/docentes'])"
              class="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-900 font-semibold py-2.5 rounded-lg transition-colors">Cancelar</button>
          </div>
        </form>
      </div>
    </section>
  `
})
export class DocenteFormComponent implements OnInit {
  form!: FormGroup;
  isEdit = false;
  loading = false;
  error = '';
  success = '';
  private id: number | null = null;

  constructor(private fb: FormBuilder, private service: DocenteService,
              public router: Router, private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      cedula: ['', [Validators.required, Validators.pattern(/^\d+$/)]],
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      correo: ['', [Validators.required, Validators.email]],
      telefono: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]]
    });
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true; this.id = +id;
      this.service.buscarPorId(this.id).subscribe({
        next: d => this.form.patchValue({ cedula: d.cedula, nombre: d.nombre, correo: d.correo, telefono: d.telefono }),
        error: () => { this.error = 'No se pudo cargar el docente'; }
      });
    }
  }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true; this.error = '';
    const obs = this.isEdit ? this.service.actualizar(this.id!, this.form.value) : this.service.crear(this.form.value);
    obs.subscribe({
      next: () => { this.success = `Docente ${this.isEdit ? 'actualizado' : 'creado'} exitosamente`; setTimeout(() => this.router.navigate(['/docentes']), 1500); },
      error: (e) => { this.loading = false; this.error = e.error?.error || 'Error al guardar'; }
    });
  }
}
