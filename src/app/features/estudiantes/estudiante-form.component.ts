import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { EstudianteService, GradoService } from '../../services/entity.services';
import { Grado } from '../../models/models';

@Component({
  selector: 'app-estudiante-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section class="p-8">
      <nav class="text-sm text-gray-400 mb-4 cursor-pointer" (click)="router.navigate(['/estudiantes'])">
        Dashboard <span class="mx-2">›</span> Estudiantes <span class="mx-2">›</span>
        <span class="text-gray-700 font-medium">{{ isEdit ? 'Editar' : 'Nuevo' }}</span>
      </nav>
      <h1 class="text-3xl font-bold text-gray-900 mb-2">{{ isEdit ? 'Editar Estudiante' : 'Nuevo Estudiante' }}</h1>
      <p class="text-gray-500 text-sm mb-8">Completa los datos del estudiante</p>

      <div *ngIf="success" class="mb-6 bg-green-50 border border-green-200 text-green-700 rounded-xl px-4 py-3 text-sm">{{ success }}</div>
      <div *ngIf="error" class="mb-6 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">{{ error }}</div>

      <div class="bg-white rounded-xl shadow-sm border border-gray-200 max-w-lg">
        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="p-8 space-y-6">
          <div>
            <label class="block text-sm font-semibold text-gray-900 mb-2">Código Estudiantil <span class="text-red-500">*</span></label>
            <input type="text" formControlName="codigo" placeholder="ej: 20240001" inputmode="numeric"
              class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all"
              [class.border-red-500]="form.get('codigo')?.invalid && form.get('codigo')?.touched"
              [attr.disabled]="isEdit ? true : null" />
            <p *ngIf="form.get('codigo')?.invalid && form.get('codigo')?.touched" class="mt-1 text-xs text-red-600">Solo dígitos numéricos</p>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-900 mb-2">Nombre completo <span class="text-red-500">*</span></label>
            <input type="text" formControlName="nombre" placeholder="ej: Laura Valentina Torres"
              class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all"
              [class.border-red-500]="form.get('nombre')?.invalid && form.get('nombre')?.touched" />
            <p *ngIf="form.get('nombre')?.invalid && form.get('nombre')?.touched" class="mt-1 text-xs text-red-600">Mínimo 3 caracteres</p>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-900 mb-2">Correo electrónico <span class="text-red-500">*</span></label>
            <input type="email" formControlName="correo" placeholder="ej: laura@correo.com"
              class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all"
              [class.border-red-500]="form.get('correo')?.invalid && form.get('correo')?.touched" />
            <p *ngIf="form.get('correo')?.invalid && form.get('correo')?.touched" class="mt-1 text-xs text-red-600">Correo inválido</p>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-900 mb-2">Grado <span class="text-red-500">*</span></label>
            <select formControlName="gradoId"
              class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 bg-white transition-all"
              [class.border-red-500]="form.get('gradoId')?.invalid && form.get('gradoId')?.touched">
              <option value="">-- Selecciona un grado --</option>
              <option *ngFor="let g of grados" [value]="g.id">{{ g.nombre }} ({{ g.nivel }})</option>
            </select>
            <p *ngIf="form.get('gradoId')?.invalid && form.get('gradoId')?.touched" class="mt-1 text-xs text-red-600">El grado es requerido</p>
          </div>
          <div class="flex gap-4 pt-2">
            <button type="submit" [disabled]="form.invalid || loading"
              class="flex-1 bg-slate-900 hover:bg-slate-700 disabled:bg-gray-400 text-white font-semibold py-2.5 rounded-lg transition-colors">
              {{ loading ? 'Guardando...' : (isEdit ? 'Guardar Cambios' : 'Crear Estudiante') }}
            </button>
            <button type="button" (click)="router.navigate(['/estudiantes'])"
              class="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-900 font-semibold py-2.5 rounded-lg transition-colors">Cancelar</button>
          </div>
        </form>
      </div>
    </section>
  `
})
export class EstudianteFormComponent implements OnInit {
  form!: FormGroup;
  isEdit = false;
  loading = false;
  error = '';
  success = '';
  grados: Grado[] = [];
  private id: number | null = null;

  constructor(private fb: FormBuilder, private service: EstudianteService,
              private gradoService: GradoService,
              public router: Router, private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      codigo: ['', [Validators.required, Validators.pattern(/^\d+$/)]],
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      correo: ['', [Validators.required, Validators.email]],
      gradoId: ['', [Validators.required]]
    });
    this.gradoService.listar().subscribe({ next: g => this.grados = g });

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true; this.id = +id;
      this.service.buscarPorId(this.id).subscribe({
        next: e => this.form.patchValue({ codigo: e.codigo, nombre: e.nombre, correo: e.correo, gradoId: e.grado?.id }),
        error: () => { this.error = 'No se pudo cargar el estudiante'; }
      });
    }
  }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true; this.error = '';
    const payload = { ...this.form.value, grado: { id: this.form.value.gradoId } };
    delete payload.gradoId;
    const obs = this.isEdit ? this.service.actualizar(this.id!, payload) : this.service.crear(payload);
    obs.subscribe({
      next: () => { this.success = `Estudiante ${this.isEdit ? 'actualizado' : 'creado'} exitosamente`; setTimeout(() => this.router.navigate(['/estudiantes']), 1500); },
      error: (e) => { this.loading = false; this.error = e.error?.error || 'Error al guardar'; }
    });
  }
}
