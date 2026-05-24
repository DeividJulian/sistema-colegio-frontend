import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DocenteService } from '../../services/entity.services';

function soloLetras(control: AbstractControl) {
  const val = control.value ?? '';
  if (!val) return null;
  return /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/.test(val) ? null : { soloLetras: true };
}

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
      <div *ngIf="success" class="mb-6 bg-green-50 border border-green-200 text-green-700 rounded-xl px-4 py-3 text-sm">✅ {{ success }}</div>
      <div *ngIf="error" class="mb-6 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">❌ {{ error }}</div>
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 max-w-lg">
        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="p-8 space-y-5">
          <div>
            <label class="block text-sm font-semibold text-gray-900 mb-1">Cédula <span class="text-red-500">*</span></label>
            <input type="text" formControlName="cedula" placeholder="ej: 1234567890" inputmode="numeric" maxlength="12"
              class="w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all"
              [class.border-red-500]="f['cedula'].invalid && f['cedula'].touched"
              [class.border-gray-300]="!(f['cedula'].invalid && f['cedula'].touched)"
              [attr.disabled]="isEdit ? true : null" />
            <div *ngIf="f['cedula'].invalid && f['cedula'].touched" class="mt-1 text-xs text-red-600 space-y-0.5">
              <p *ngIf="f['cedula'].hasError('required')">⚠ La cédula es obligatoria</p>
              <p *ngIf="f['cedula'].hasError('minlength')">⚠ Mínimo 6 dígitos</p>
              <p *ngIf="f['cedula'].hasError('maxlength')">⚠ Máximo 12 dígitos</p>
              <p *ngIf="f['cedula'].hasError('pattern')">⚠ Solo números, sin letras ni espacios</p>
            </div>
            <p class="mt-1 text-xs text-gray-400">Solo números. Entre 6 y 12 dígitos.</p>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-900 mb-1">Nombre completo <span class="text-red-500">*</span></label>
            <input type="text" formControlName="nombre" placeholder="ej: Carlos Andrés Pérez"
              class="w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all"
              [class.border-red-500]="f['nombre'].invalid && f['nombre'].touched"
              [class.border-gray-300]="!(f['nombre'].invalid && f['nombre'].touched)" />
            <div *ngIf="f['nombre'].invalid && f['nombre'].touched" class="mt-1 text-xs text-red-600 space-y-0.5">
              <p *ngIf="f['nombre'].hasError('required')">⚠ El nombre es obligatorio</p>
              <p *ngIf="f['nombre'].hasError('minlength')">⚠ Mínimo 5 caracteres</p>
              <p *ngIf="f['nombre'].hasError('maxlength')">⚠ Máximo 80 caracteres</p>
              <p *ngIf="f['nombre'].hasError('soloLetras')">⚠ El nombre solo puede contener letras, sin números</p>
            </div>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-900 mb-1">Correo electrónico <span class="text-red-500">*</span></label>
            <input type="email" formControlName="correo" placeholder="ej: carlos@colegio.edu.co"
              class="w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all"
              [class.border-red-500]="f['correo'].invalid && f['correo'].touched"
              [class.border-gray-300]="!(f['correo'].invalid && f['correo'].touched)" />
            <div *ngIf="f['correo'].invalid && f['correo'].touched" class="mt-1 text-xs text-red-600 space-y-0.5">
              <p *ngIf="f['correo'].hasError('required')">⚠ El correo es obligatorio</p>
              <p *ngIf="f['correo'].hasError('email')">⚠ Formato inválido. Ej: nombre&#64;correo.com</p>
            </div>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-900 mb-1">Teléfono <span class="text-red-500">*</span></label>
            <input type="tel" formControlName="telefono" placeholder="ej: 3001234567" maxlength="10" inputmode="numeric"
              class="w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all"
              [class.border-red-500]="f['telefono'].invalid && f['telefono'].touched"
              [class.border-gray-300]="!(f['telefono'].invalid && f['telefono'].touched)" />
            <div *ngIf="f['telefono'].invalid && f['telefono'].touched" class="mt-1 text-xs text-red-600 space-y-0.5">
              <p *ngIf="f['telefono'].hasError('required')">⚠ El teléfono es obligatorio</p>
              <p *ngIf="f['telefono'].hasError('pattern')">⚠ Exactamente 10 dígitos. Ej: 3001234567</p>
            </div>
            <p class="mt-1 text-xs text-gray-400">Exactamente 10 dígitos, sin espacios ni guiones.</p>
          </div>
          <div class="flex gap-4 pt-2">
            <button type="submit" [disabled]="form.invalid || loading"
              class="flex-1 bg-slate-900 hover:bg-slate-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-lg transition-colors">
              {{ loading ? 'Guardando...' : (isEdit ? 'Guardar Cambios' : 'Crear Docente') }}
            </button>
            <button type="button" (click)="router.navigate(['/docentes'])"
              class="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-900 font-semibold py-2.5 rounded-lg transition-colors">Cancelar</button>
          </div>
          <p class="text-xs text-gray-400 text-center">Los campos con <span class="text-red-500">*</span> son obligatorios</p>
        </form>
      </div>
    </section>
  `
})
export class DocenteFormComponent implements OnInit {
  form!: FormGroup;
  isEdit = false; loading = false; error = ''; success = '';
  private id: number | null = null;
  get f() { return this.form.controls; }
  constructor(private fb: FormBuilder, private service: DocenteService,
              public router: Router, private route: ActivatedRoute) {}
  ngOnInit(): void {
    this.form = this.fb.group({
      cedula: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(12), Validators.pattern(/^\d+$/)]],
      nombre: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(80), soloLetras]],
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