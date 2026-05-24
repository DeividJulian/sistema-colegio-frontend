import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { GradoService } from '../../services/entity.services';
import { NIVELES_GRADO } from '../../models/models';

function nombreGradoValido(control: AbstractControl) {
  const val = control.value ?? '';
  if (!val) return null;
  if (!/[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ]/.test(val)) return { sinLetras: true };
  if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s0-9\-]+$/.test(val)) return { caracteresInvalidos: true };
  return null;
}

@Component({
  selector: 'app-grado-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section class="p-8">
      <nav class="text-sm text-gray-400 mb-4 cursor-pointer" (click)="router.navigate(['/grados'])">
        Dashboard <span class="mx-2">›</span> Grados <span class="mx-2">›</span>
        <span class="text-gray-700 font-medium">{{ isEdit ? 'Editar' : 'Nuevo' }}</span>
      </nav>
      <h1 class="text-3xl font-bold text-gray-900 mb-2">{{ isEdit ? 'Editar Grado' : 'Nuevo Grado' }}</h1>
      <p class="text-gray-500 text-sm mb-8">Registra un grado escolar de la institución</p>
      <div *ngIf="success" class="mb-6 bg-green-50 border border-green-200 text-green-700 rounded-xl px-4 py-3 text-sm">✅ {{ success }}</div>
      <div *ngIf="error" class="mb-6 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">❌ {{ error }}</div>
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 max-w-lg">
        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="p-8 space-y-5">
          <div>
            <label class="block text-sm font-semibold text-gray-900 mb-1">Nombre del Grado <span class="text-red-500">*</span></label>
            <input type="text" formControlName="nombre" placeholder="ej: Décimo A"
              class="w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all"
              [class.border-red-500]="f['nombre'].invalid && f['nombre'].touched"
              [class.border-gray-300]="!(f['nombre'].invalid && f['nombre'].touched)" />
            <div *ngIf="f['nombre'].invalid && f['nombre'].touched" class="mt-1 text-xs text-red-600 space-y-0.5">
              <p *ngIf="f['nombre'].hasError('required')">⚠ El nombre es obligatorio</p>
              <p *ngIf="f['nombre'].hasError('minlength')">⚠ Mínimo 3 caracteres</p>
              <p *ngIf="f['nombre'].hasError('maxlength')">⚠ Máximo 30 caracteres</p>
              <p *ngIf="f['nombre'].hasError('sinLetras')">⚠ El nombre debe contener al menos una letra, no puede ser solo números</p>
              <p *ngIf="f['nombre'].hasError('caracteresInvalidos')">⚠ Solo se permiten letras, números y guiones</p>
            </div>
            <p class="mt-1 text-xs text-gray-400">Debe contener letras. Ej: "Décimo A", "Once B", "Quinto 1"</p>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-900 mb-1">Nivel <span class="text-red-500">*</span></label>
            <select formControlName="nivel" class="w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 bg-white transition-all"
              [class.border-red-500]="f['nivel'].invalid && f['nivel'].touched"
              [class.border-gray-300]="!(f['nivel'].invalid && f['nivel'].touched)">
              <option value="">-- Selecciona un nivel --</option>
              <option *ngFor="let n of niveles" [value]="n.value">{{ n.label }}</option>
            </select>
            <p *ngIf="f['nivel'].invalid && f['nivel'].touched" class="mt-1 text-xs text-red-600">⚠ Debes seleccionar un nivel</p>
          </div>
          <div class="flex gap-4 pt-2">
            <button type="submit" [disabled]="form.invalid || loading"
              class="flex-1 bg-slate-900 hover:bg-slate-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-lg transition-colors">
              {{ loading ? 'Guardando...' : (isEdit ? 'Guardar Cambios' : 'Crear Grado') }}
            </button>
            <button type="button" (click)="router.navigate(['/grados'])"
              class="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-900 font-semibold py-2.5 rounded-lg transition-colors">Cancelar</button>
          </div>
          <p class="text-xs text-gray-400 text-center">Los campos con <span class="text-red-500">*</span> son obligatorios</p>
        </form>
      </div>
    </section>
  `
})
export class GradoFormComponent implements OnInit {
  form!: FormGroup;
  isEdit = false; loading = false; error = ''; success = '';
  niveles = NIVELES_GRADO;
  private gradoId: number | null = null;
  get f() { return this.form.controls; }

  constructor(private fb: FormBuilder, private service: GradoService,
              public router: Router, private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(30), nombreGradoValido]],
      nivel: ['', [Validators.required]]
    });
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true; this.gradoId = +id;
      this.service.buscarPorId(this.gradoId).subscribe({
        next: g => this.form.patchValue({ nombre: g.nombre, nivel: g.nivel }),
        error: () => { this.error = 'No se pudo cargar el grado'; }
      });
    }
  }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true; this.error = '';
    const obs = this.isEdit ? this.service.actualizar(this.gradoId!, this.form.value) : this.service.crear(this.form.value);
    obs.subscribe({
      next: () => { this.success = `Grado ${this.isEdit ? 'actualizado' : 'creado'} exitosamente`; setTimeout(() => this.router.navigate(['/grados']), 1500); },
      error: (e) => { this.loading = false; this.error = e.error?.error || 'Nombre inválido o ya existe'; }
    });
  }
}