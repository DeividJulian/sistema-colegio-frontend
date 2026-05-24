import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ActividadService, MateriaService, DocenteService } from '../../services/entity.services';
import { Materia, Docente, TIPOS_ACTIVIDAD } from '../../models/models';

function tituloValido(control: AbstractControl) {
  const val = (control.value ?? '').toString().trim();
  if (!val) return null;
  if (/\d/.test(val)) return { tieneNumeros: true };
  if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s\-\.]+$/.test(val)) return { caracteresInvalidos: true };
  return null;
}

function fechaFutura(control: AbstractControl) {
  if (!control.value) return null;
  const hoy = new Date(); hoy.setHours(0,0,0,0);
  return new Date(control.value) >= hoy ? null : { fechaPasada: true };
}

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
      <p class="text-gray-500 text-sm mb-8">Completa todos los campos correctamente</p>
      <div *ngIf="success" class="mb-6 bg-green-50 border border-green-200 text-green-700 rounded-xl px-4 py-3 text-sm">✅ {{ success }}</div>
      <div *ngIf="error" class="mb-6 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">❌ {{ error }}</div>
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 max-w-lg">
        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="p-8 space-y-5">
          <div>
            <label class="block text-sm font-semibold text-gray-900 mb-1">Título <span class="text-red-500">*</span></label>
            <input type="text" formControlName="titulo" placeholder="ej: Examen parcial de álgebra"
              class="w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all"
              [class.border-red-500]="f['titulo'].invalid && f['titulo'].touched"
              [class.border-gray-300]="!(f['titulo'].invalid && f['titulo'].touched)" />
            <div *ngIf="f['titulo'].invalid && f['titulo'].touched" class="mt-1 text-xs text-red-600 space-y-0.5">
              <p *ngIf="f['titulo'].hasError('required')">⚠ El título es obligatorio</p>
              <p *ngIf="f['titulo'].hasError('minlength')">⚠ Mínimo 5 caracteres</p>
              <p *ngIf="f['titulo'].hasError('maxlength')">⚠ Máximo 100 caracteres</p>
              <p *ngIf="f['titulo'].hasError('tieneNumeros')">⚠ El título no puede contener números</p>
              <p *ngIf="f['titulo'].hasError('caracteresInvalidos')">⚠ Solo se permiten letras y espacios</p>
            </div>
            <p class="mt-1 text-xs text-gray-400">Solo letras. Ej: "Examen parcial de álgebra"</p>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-900 mb-1">Tipo de Actividad <span class="text-red-500">*</span></label>
            <select formControlName="tipo" class="w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 bg-white transition-all"
              [class.border-red-500]="f['tipo'].invalid && f['tipo'].touched"
              [class.border-gray-300]="!(f['tipo'].invalid && f['tipo'].touched)">
              <option value="">-- Selecciona un tipo --</option>
              <option *ngFor="let t of tipos" [value]="t.value">{{ t.label }}</option>
            </select>
            <p *ngIf="f['tipo'].invalid && f['tipo'].touched" class="mt-1 text-xs text-red-600">⚠ Debes seleccionar un tipo</p>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-900 mb-1">Valor Máximo (1–100 pts) <span class="text-red-500">*</span></label>
            <input type="number" formControlName="valorMaximo" placeholder="ej: 100" min="1" max="100"
              class="w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all"
              [class.border-red-500]="f['valorMaximo'].invalid && f['valorMaximo'].touched"
              [class.border-gray-300]="!(f['valorMaximo'].invalid && f['valorMaximo'].touched)" />
            <div *ngIf="f['valorMaximo'].invalid && f['valorMaximo'].touched" class="mt-1 text-xs text-red-600 space-y-0.5">
              <p *ngIf="f['valorMaximo'].hasError('required')">⚠ El valor es obligatorio</p>
              <p *ngIf="f['valorMaximo'].hasError('min')">⚠ El valor mínimo es 1 punto</p>
              <p *ngIf="f['valorMaximo'].hasError('max')">⚠ El valor máximo es 100 puntos</p>
            </div>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-900 mb-1">Fecha Límite <span class="text-red-500">*</span></label>
            <input type="date" formControlName="fechaLimite" [min]="hoy"
              class="w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all"
              [class.border-red-500]="f['fechaLimite'].invalid && f['fechaLimite'].touched"
              [class.border-gray-300]="!(f['fechaLimite'].invalid && f['fechaLimite'].touched)" />
            <div *ngIf="f['fechaLimite'].invalid && f['fechaLimite'].touched" class="mt-1 text-xs text-red-600 space-y-0.5">
              <p *ngIf="f['fechaLimite'].hasError('required')">⚠ La fecha límite es obligatoria</p>
              <p *ngIf="f['fechaLimite'].hasError('fechaPasada')">⚠ La fecha no puede ser anterior a hoy</p>
            </div>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-900 mb-1">Materia <span class="text-red-500">*</span></label>
            <select formControlName="materiaId" class="w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 bg-white transition-all"
              [class.border-red-500]="f['materiaId'].invalid && f['materiaId'].touched"
              [class.border-gray-300]="!(f['materiaId'].invalid && f['materiaId'].touched)">
              <option value="">-- Selecciona una materia --</option>
              <option *ngFor="let m of materias" [value]="m.id">{{ m.nombre }} ({{ m.codigo }})</option>
            </select>
            <p *ngIf="f['materiaId'].invalid && f['materiaId'].touched" class="mt-1 text-xs text-red-600">⚠ Debes seleccionar una materia</p>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-900 mb-1">Docente <span class="text-red-500">*</span></label>
            <select formControlName="docenteId" class="w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 bg-white transition-all"
              [class.border-red-500]="f['docenteId'].invalid && f['docenteId'].touched"
              [class.border-gray-300]="!(f['docenteId'].invalid && f['docenteId'].touched)">
              <option value="">-- Selecciona un docente --</option>
              <option *ngFor="let d of docentes" [value]="d.id">{{ d.nombre }}</option>
            </select>
            <p *ngIf="f['docenteId'].invalid && f['docenteId'].touched" class="mt-1 text-xs text-red-600">⚠ Debes seleccionar un docente</p>
          </div>
          <div class="flex gap-4 pt-2">
            <button type="submit" [disabled]="form.invalid || loading"
              class="flex-1 bg-slate-900 hover:bg-slate-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-lg transition-colors">
              {{ loading ? 'Guardando...' : (isEdit ? 'Guardar Cambios' : 'Crear Actividad') }}
            </button>
            <button type="button" (click)="router.navigate(['/actividades'])"
              class="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-900 font-semibold py-2.5 rounded-lg transition-colors">Cancelar</button>
          </div>
          <p class="text-xs text-gray-400 text-center">Los campos con <span class="text-red-500">*</span> son obligatorios</p>
        </form>
      </div>
    </section>
  `
})
export class ActividadFormComponent implements OnInit {
  form!: FormGroup;
  isEdit = false; loading = false; error = ''; success = '';
  materias: Materia[] = []; docentes: Docente[] = [];
  tipos = TIPOS_ACTIVIDAD;
  hoy = new Date().toISOString().split('T')[0];
  private id: number | null = null;
  get f() { return this.form.controls; }

  constructor(private fb: FormBuilder, private service: ActividadService,
              private materiaService: MateriaService, private docenteService: DocenteService,
              public router: Router, private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      titulo: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(100), tituloValido]],
      tipo: ['', [Validators.required]],
      valorMaximo: ['', [Validators.required, Validators.min(1), Validators.max(100)]],
      fechaLimite: ['', [Validators.required, fechaFutura]],
      materiaId: ['', [Validators.required]],
      docenteId: ['', [Validators.required]]
    });
    this.materiaService.listar().subscribe({ next: m => this.materias = m });
    this.docenteService.listar().subscribe({ next: d => this.docentes = d });
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true; this.id = +id;
      this.service.buscarPorId(this.id).subscribe({
        next: a => this.form.patchValue({ titulo: a.titulo, tipo: a.tipo, valorMaximo: a.valorMaximo, fechaLimite: a.fechaLimite, materiaId: a.materia?.id, docenteId: a.docente?.id }),
        error: () => { this.error = 'No se pudo cargar la actividad'; }
      });
    }
  }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true; this.error = '';
    const payload = {
      titulo: this.form.value.titulo,
      tipo: this.form.value.tipo,
      valorMaximo: this.form.value.valorMaximo,
      fechaLimite: this.form.value.fechaLimite,
      materia: { id: this.form.value.materiaId },
      docente: { id: this.form.value.docenteId }
    };
    const obs = this.isEdit ? this.service.actualizar(this.id!, payload) : this.service.crear(payload);
    obs.subscribe({
      next: () => { this.success = `Actividad ${this.isEdit ? 'actualizada' : 'creada'} exitosamente`; setTimeout(() => this.router.navigate(['/actividades']), 1500); },
      error: (e) => { this.loading = false; this.error = e.error?.error || 'Título inválido: solo letras permitidas'; }
    });
  }
}