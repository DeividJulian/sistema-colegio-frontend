import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AsignacionService, EstudianteService, ActividadService } from '../../services/entity.services';
import { Estudiante, Actividad, ESTADOS_ASIGNACION } from '../../models/models';

@Component({
  selector: 'app-asignacion-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section class="p-8">
      <nav class="text-sm text-gray-400 mb-4 cursor-pointer" (click)="router.navigate(['/asignaciones'])">
        Dashboard <span class="mx-2">›</span> Asignaciones <span class="mx-2">›</span>
        <span class="text-gray-700 font-medium">{{ isEdit ? 'Calificar / Editar' : 'Nueva' }}</span>
      </nav>
      <h1 class="text-3xl font-bold text-gray-900 mb-2">{{ isEdit ? 'Calificar Asignación' : 'Nueva Asignación' }}</h1>
      <p class="text-gray-500 text-sm mb-8">{{ isEdit ? 'Actualiza el estado y calificación' : 'Asigna una actividad a un estudiante' }}</p>

      <div *ngIf="success" class="mb-6 bg-green-50 border border-green-200 text-green-700 rounded-xl px-4 py-3 text-sm">{{ success }}</div>
      <div *ngIf="error" class="mb-6 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">{{ error }}</div>

      <div class="bg-white rounded-xl shadow-sm border border-gray-200 max-w-lg">
        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="p-8 space-y-6">

          <!-- Solo para crear -->
          <ng-container *ngIf="!isEdit">
            <div>
              <label class="block text-sm font-semibold text-gray-900 mb-2">Estudiante <span class="text-red-500">*</span></label>
              <select formControlName="estudianteId" class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 bg-white transition-all">
                <option value="">-- Selecciona un estudiante --</option>
                <option *ngFor="let e of estudiantes" [value]="e.id">{{ e.nombre }} — {{ e.grado?.nombre }}</option>
              </select>
              <p *ngIf="form.get('estudianteId')?.invalid && form.get('estudianteId')?.touched" class="mt-1 text-xs text-red-600">El estudiante es requerido</p>
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-900 mb-2">Actividad <span class="text-red-500">*</span></label>
              <select formControlName="actividadId" class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 bg-white transition-all">
                <option value="">-- Selecciona una actividad --</option>
                <option *ngFor="let a of actividades" [value]="a.id">{{ a.titulo }} — {{ a.materia?.nombre }}</option>
              </select>
              <p *ngIf="form.get('actividadId')?.invalid && form.get('actividadId')?.touched" class="mt-1 text-xs text-red-600">La actividad es requerida</p>
            </div>
          </ng-container>

          <!-- Para crear y editar -->
          <div>
            <label class="block text-sm font-semibold text-gray-900 mb-2">Estado <span class="text-red-500">*</span></label>
            <select formControlName="estado" class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 bg-white transition-all">
              <option *ngFor="let e of estados" [value]="e.value">{{ e.label }}</option>
            </select>
          </div>

          <!-- Nota — solo si estado es CALIFICADO -->
          <div *ngIf="form.get('estado')?.value === 'CALIFICADO'">
            <label class="block text-sm font-semibold text-gray-900 mb-2">Nota (0–100) <span class="text-red-500">*</span></label>
            <input type="number" formControlName="nota" placeholder="ej: 85" min="0" max="100"
              class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all"
              [class.border-red-500]="form.get('nota')?.invalid && form.get('nota')?.touched" />
            <p *ngIf="form.get('nota')?.invalid && form.get('nota')?.touched" class="mt-1 text-xs text-red-600">Nota entre 0 y 100</p>
          </div>

          <div *ngIf="isEdit">
            <label class="block text-sm font-semibold text-gray-900 mb-2">Fecha de Entrega</label>
            <input type="date" formControlName="fechaEntrega"
              class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all" />
          </div>

          <div class="flex gap-4 pt-2">
            <button type="submit" [disabled]="form.invalid || loading"
              class="flex-1 bg-slate-900 hover:bg-slate-700 disabled:bg-gray-400 text-white font-semibold py-2.5 rounded-lg transition-colors">
              {{ loading ? 'Guardando...' : (isEdit ? 'Guardar Calificación' : 'Crear Asignación') }}
            </button>
            <button type="button" (click)="router.navigate(['/asignaciones'])"
              class="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-900 font-semibold py-2.5 rounded-lg transition-colors">Cancelar</button>
          </div>
        </form>
      </div>
    </section>
  `
})
export class AsignacionFormComponent implements OnInit {
  form!: FormGroup;
  isEdit = false;
  loading = false;
  error = '';
  success = '';
  estudiantes: Estudiante[] = [];
  actividades: Actividad[] = [];
  estados = ESTADOS_ASIGNACION;
  private id: number | null = null;

  constructor(private fb: FormBuilder, private service: AsignacionService,
              private estudianteService: EstudianteService,
              private actividadService: ActividadService,
              public router: Router, private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      estudianteId: ['', [Validators.required]],
      actividadId: ['', [Validators.required]],
      estado: ['PENDIENTE', [Validators.required]],
      nota: [null, [Validators.min(0), Validators.max(100)]],
      fechaEntrega: [null]
    });

    this.estudianteService.listar().subscribe({ next: e => this.estudiantes = e });
    this.actividadService.listar().subscribe({ next: a => this.actividades = a });

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true; this.id = +id;
      // En edición no necesitamos los selects de estudiante/actividad
      this.form.get('estudianteId')?.clearValidators();
      this.form.get('actividadId')?.clearValidators();
      this.form.get('estudianteId')?.updateValueAndValidity();
      this.form.get('actividadId')?.updateValueAndValidity();

      this.service.buscarPorId(this.id).subscribe({
        next: a => this.form.patchValue({ estado: a.estado, nota: a.nota, fechaEntrega: a.fechaEntrega }),
        error: () => { this.error = 'No se pudo cargar la asignación'; }
      });
    }
  }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true; this.error = '';

    let obs;
    if (this.isEdit) {
      const payload: any = { estado: this.form.value.estado };
      if (this.form.value.estado === 'CALIFICADO') payload.nota = this.form.value.nota;
      if (this.form.value.fechaEntrega) payload.fechaEntrega = this.form.value.fechaEntrega;
      obs = this.service.actualizar(this.id!, payload);
    } else {
      const payload = {
        estudiante: { id: this.form.value.estudianteId },
        actividad: { id: this.form.value.actividadId },
        estado: this.form.value.estado
      };
      obs = this.service.crear(payload);
    }

    obs.subscribe({
      next: () => {
        this.success = `Asignación ${this.isEdit ? 'actualizada' : 'creada'} exitosamente`;
        setTimeout(() => this.router.navigate(['/asignaciones']), 1500);
      },
      error: (e) => { this.loading = false; this.error = e.error?.error || 'Error al guardar'; }
    });
  }
}
