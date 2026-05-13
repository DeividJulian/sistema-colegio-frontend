import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ActividadService, MateriaService, DocenteService } from '../../services/entity.services';
import { Materia, Docente, TIPOS_ACTIVIDAD } from '../../models/models';

@Component({
  selector: 'app-actividad-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section class="p-8">
      <nav class="text-sm text-gray-400 mb-4 cursor-pointer" (click)="router.navigate(['/actividades'])">
        Dashboard <span class="mx-2">›</span> Actividades <span class="mx-2">›</span>
        <span class="text-gray-700 font-medium">{{ isEdit ? 'Editar' : 'Nueva' }}</span>
      </nav>
      <h1 class="text-3xl font-bold text-gray-900 mb-2">{{ isEdit ? 'Editar Actividad' : 'Nueva Actividad' }}</h1>
      <p class="text-gray-500 text-sm mb-8">Configura los datos de la actividad evaluativa</p>

      <div *ngIf="success" class="mb-6 bg-green-50 border border-green-200 text-green-700 rounded-xl px-4 py-3 text-sm">{{ success }}</div>
      <div *ngIf="error" class="mb-6 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">{{ error }}</div>

      <div class="bg-white rounded-xl shadow-sm border border-gray-200 max-w-lg">
        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="p-8 space-y-6">
          <div>
            <label class="block text-sm font-semibold text-gray-900 mb-2">Título <span class="text-red-500">*</span></label>
            <input type="text" formControlName="titulo" placeholder="ej: Examen parcial álgebra"
              class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all"
              [class.border-red-500]="form.get('titulo')?.invalid && form.get('titulo')?.touched" />
            <p *ngIf="form.get('titulo')?.invalid && form.get('titulo')?.touched" class="mt-1 text-xs text-red-600">Mínimo 3 caracteres</p>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-900 mb-2">Tipo de Actividad <span class="text-red-500">*</span></label>
            <select formControlName="tipo" class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 bg-white transition-all">
              <option value="">-- Selecciona un tipo --</option>
              <option *ngFor="let t of tipos" [value]="t.value">{{ t.label }}</option>
            </select>
            <p *ngIf="form.get('tipo')?.invalid && form.get('tipo')?.touched" class="mt-1 text-xs text-red-600">El tipo es requerido</p>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-900 mb-2">Valor Máximo (1–100) <span class="text-red-500">*</span></label>
            <input type="number" formControlName="valorMaximo" placeholder="ej: 100" min="1" max="100"
              class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all"
              [class.border-red-500]="form.get('valorMaximo')?.invalid && form.get('valorMaximo')?.touched" />
            <p *ngIf="form.get('valorMaximo')?.invalid && form.get('valorMaximo')?.touched" class="mt-1 text-xs text-red-600">Valor entre 1 y 100</p>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-900 mb-2">Fecha Límite <span class="text-red-500">*</span></label>
            <input type="date" formControlName="fechaLimite"
              class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all"
              [class.border-red-500]="form.get('fechaLimite')?.invalid && form.get('fechaLimite')?.touched" />
            <p *ngIf="form.get('fechaLimite')?.invalid && form.get('fechaLimite')?.touched" class="mt-1 text-xs text-red-600">La fecha es requerida</p>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-900 mb-2">Materia <span class="text-red-500">*</span></label>
            <select formControlName="materiaId" class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 bg-white transition-all">
              <option value="">-- Selecciona una materia --</option>
              <option *ngFor="let m of materias" [value]="m.id">{{ m.nombre }} ({{ m.codigo }})</option>
            </select>
            <p *ngIf="form.get('materiaId')?.invalid && form.get('materiaId')?.touched" class="mt-1 text-xs text-red-600">La materia es requerida</p>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-900 mb-2">Docente <span class="text-red-500">*</span></label>
            <select formControlName="docenteId" class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 bg-white transition-all">
              <option value="">-- Selecciona un docente --</option>
              <option *ngFor="let d of docentes" [value]="d.id">{{ d.nombre }}</option>
            </select>
            <p *ngIf="form.get('docenteId')?.invalid && form.get('docenteId')?.touched" class="mt-1 text-xs text-red-600">El docente es requerido</p>
          </div>
          <div class="flex gap-4 pt-2">
            <button type="submit" [disabled]="form.invalid || loading"
              class="flex-1 bg-slate-900 hover:bg-slate-700 disabled:bg-gray-400 text-white font-semibold py-2.5 rounded-lg transition-colors">
              {{ loading ? 'Guardando...' : (isEdit ? 'Guardar Cambios' : 'Crear Actividad') }}
            </button>
            <button type="button" (click)="router.navigate(['/actividades'])"
              class="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-900 font-semibold py-2.5 rounded-lg transition-colors">Cancelar</button>
          </div>
        </form>
      </div>
    </section>
  `
})
export class ActividadFormComponent implements OnInit {
  form!: FormGroup;
  isEdit = false;
  loading = false;
  error = '';
  success = '';
  materias: Materia[] = [];
  docentes: Docente[] = [];
  tipos = TIPOS_ACTIVIDAD;
  private id: number | null = null;

  constructor(private fb: FormBuilder, private service: ActividadService,
              private materiaService: MateriaService, private docenteService: DocenteService,
              public router: Router, private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      titulo: ['', [Validators.required, Validators.minLength(3)]],
      tipo: ['', [Validators.required]],
      valorMaximo: ['', [Validators.required, Validators.min(1), Validators.max(100)]],
      fechaLimite: ['', [Validators.required]],
      materiaId: ['', [Validators.required]],
      docenteId: ['', [Validators.required]]
    });
    this.materiaService.listar().subscribe({ next: m => this.materias = m });
    this.docenteService.listar().subscribe({ next: d => this.docentes = d });

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true; this.id = +id;
      this.service.buscarPorId(this.id).subscribe({
        next: a => this.form.patchValue({
          titulo: a.titulo, tipo: a.tipo, valorMaximo: a.valorMaximo,
          fechaLimite: a.fechaLimite, materiaId: a.materia?.id, docenteId: a.docente?.id
        }),
        error: () => { this.error = 'No se pudo cargar la actividad'; }
      });
    }
  }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true; this.error = '';
    const payload = {
      titulo: this.form.value.titulo, tipo: this.form.value.tipo,
      valorMaximo: this.form.value.valorMaximo, fechaLimite: this.form.value.fechaLimite,
      materia: { id: this.form.value.materiaId },
      docente: { id: this.form.value.docenteId }
    };
    const obs = this.isEdit ? this.service.actualizar(this.id!, payload) : this.service.crear(payload);
    obs.subscribe({
      next: () => { this.success = `Actividad ${this.isEdit ? 'actualizada' : 'creada'} exitosamente`; setTimeout(() => this.router.navigate(['/actividades']), 1500); },
      error: (e) => { this.loading = false; this.error = e.error?.error || 'Error al guardar'; }
    });
  }
}
