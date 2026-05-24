import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MateriaService } from '../../services/entity.services';

function codigoValido(control: AbstractControl) {
  const val = control.value ?? '';
  if (!val) return null;
  return /^[A-Z0-9\-]+$/.test(val) ? null : { codigoInvalido: true };
}
function soloLetras(control: AbstractControl) {
  const val = control.value ?? '';
  if (!val) return null;
  return /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s\-]+$/.test(val) ? null : { soloLetras: true };
}

@Component({
  selector: 'app-materia-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section class="p-8">
      <nav class="text-sm text-gray-400 mb-4 cursor-pointer" (click)="router.navigate(['/materias'])">
        Dashboard <span class="mx-2">›</span> Materias <span class="mx-2">›</span>
        <span class="text-gray-700 font-medium">{{ isEdit ? 'Editar' : 'Nueva' }}</span>
      </nav>
      <h1 class="text-3xl font-bold text-gray-900 mb-2">{{ isEdit ? 'Editar Materia' : 'Nueva Materia' }}</h1>
      <div *ngIf="success" class="mb-6 bg-green-50 border border-green-200 text-green-700 rounded-xl px-4 py-3 text-sm">✅ {{ success }}</div>
      <div *ngIf="error" class="mb-6 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">❌ {{ error }}</div>
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 max-w-lg">
        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="p-8 space-y-5">
          <div>
            <label class="block text-sm font-semibold text-gray-900 mb-1">Código <span class="text-red-500">*</span></label>
            <input type="text" formControlName="codigo" placeholder="ej: MAT-101"
              class="w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all uppercase"
              [class.border-red-500]="f['codigo'].invalid && f['codigo'].touched"
              [class.border-gray-300]="!(f['codigo'].invalid && f['codigo'].touched)" />
            <div *ngIf="f['codigo'].invalid && f['codigo'].touched" class="mt-1 text-xs text-red-600 space-y-0.5">
              <p *ngIf="f['codigo'].hasError('required')">⚠ El código es obligatorio</p>
              <p *ngIf="f['codigo'].hasError('minlength')">⚠ Mínimo 3 caracteres</p>
              <p *ngIf="f['codigo'].hasError('maxlength')">⚠ Máximo 10 caracteres</p>
              <p *ngIf="f['codigo'].hasError('codigoInvalido')">⚠ Solo mayúsculas, números y guiones. Ej: MAT-101</p>
            </div>
            <p class="mt-1 text-xs text-gray-400">Formato: LETRAS-NÚMEROS. Ej: MAT-101, ESP-202</p>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-900 mb-1">Nombre <span class="text-red-500">*</span></label>
            <input type="text" formControlName="nombre" placeholder="ej: Matemáticas"
              class="w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all"
              [class.border-red-500]="f['nombre'].invalid && f['nombre'].touched"
              [class.border-gray-300]="!(f['nombre'].invalid && f['nombre'].touched)" />
            <div *ngIf="f['nombre'].invalid && f['nombre'].touched" class="mt-1 text-xs text-red-600 space-y-0.5">
              <p *ngIf="f['nombre'].hasError('required')">⚠ El nombre es obligatorio</p>
              <p *ngIf="f['nombre'].hasError('minlength')">⚠ Mínimo 3 caracteres</p>
              <p *ngIf="f['nombre'].hasError('maxlength')">⚠ Máximo 50 caracteres</p>
              <p *ngIf="f['nombre'].hasError('soloLetras')">⚠ Solo se permiten letras, sin números</p>
            </div>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-900 mb-1">Descripción</label>
            <textarea formControlName="descripcion" rows="3" placeholder="Descripción breve de la materia..."
              class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all resize-none"></textarea>
            <p *ngIf="f['descripcion'].hasError('maxlength') && f['descripcion'].touched" class="mt-1 text-xs text-red-600">⚠ Máximo 300 caracteres</p>
            <p class="mt-1 text-xs text-gray-400">Opcional. Máximo 300 caracteres.</p>
          </div>
          <div class="flex gap-4 pt-2">
            <button type="submit" [disabled]="form.invalid || loading"
              class="flex-1 bg-slate-900 hover:bg-slate-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-lg transition-colors">
              {{ loading ? 'Guardando...' : (isEdit ? 'Guardar Cambios' : 'Crear Materia') }}
            </button>
            <button type="button" (click)="router.navigate(['/materias'])"
              class="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-900 font-semibold py-2.5 rounded-lg transition-colors">Cancelar</button>
          </div>
          <p class="text-xs text-gray-400 text-center">Los campos con <span class="text-red-500">*</span> son obligatorios</p>
        </form>
      </div>
    </section>
  `
})
export class MateriaFormComponent implements OnInit {
  form!: FormGroup;
  isEdit = false; loading = false; error = ''; success = '';
  private id: number | null = null;
  get f() { return this.form.controls; }
  constructor(private fb: FormBuilder, private service: MateriaService,
              public router: Router, private route: ActivatedRoute) {}
  ngOnInit(): void {
    this.form = this.fb.group({
      codigo: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(10), codigoValido]],
      nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50), soloLetras]],
      descripcion: ['', [Validators.maxLength(300)]]
    });
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true; this.id = +id;
      this.service.buscarPorId(this.id).subscribe({
        next: m => this.form.patchValue({ codigo: m.codigo, nombre: m.nombre, descripcion: m.descripcion }),
        error: () => { this.error = 'No se pudo cargar la materia'; }
      });
    }
  }
  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true; this.error = '';
    const obs = this.isEdit ? this.service.actualizar(this.id!, this.form.value) : this.service.crear(this.form.value);
    obs.subscribe({
      next: () => { this.success = `Materia ${this.isEdit ? 'actualizada' : 'creada'} exitosamente`; setTimeout(() => this.router.navigate(['/materias']), 1500); },
      error: (e) => { this.loading = false; this.error = e.error?.error || 'Error al guardar'; }
    });
  }
}