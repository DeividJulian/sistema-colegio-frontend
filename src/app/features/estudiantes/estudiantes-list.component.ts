import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { Estudiante } from '../../models/models';
import { EstudianteService } from '../../services/entity.services';

@Component({
  selector: 'app-estudiantes-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="p-8">
      <nav class="text-sm text-gray-400 mb-4">Dashboard <span class="mx-2">›</span> <span class="text-gray-700 font-medium">Estudiantes</span></nav>
      <div class="flex items-center justify-between mb-6">
        <div>
          <h1 class="text-3xl font-bold text-gray-900">🧑‍🎒 Estudiantes</h1>
          <p class="text-gray-500 text-sm mt-1">Gestiona los estudiantes matriculados</p>
        </div>
        <a routerLink="/estudiantes/nuevo" class="bg-slate-900 hover:bg-slate-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors">
          + Nuevo Estudiante
        </a>
      </div>
      <div *ngIf="loading" class="flex justify-center py-20"><div class="animate-spin rounded-full h-10 w-10 border-b-2 border-slate-900"></div></div>
      <div *ngIf="error" class="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm mb-4">{{ error }}</div>
      <div *ngIf="!loading" class="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <table class="w-full text-sm">
          <thead class="bg-gray-50 border-b border-gray-200">
            <tr>
              <th class="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Código</th>
              <th class="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Nombre</th>
              <th class="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Correo</th>
              <th class="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Grado</th>
              <th class="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            <tr *ngFor="let e of estudiantes" class="hover:bg-gray-50 transition-colors">
              <td class="px-6 py-4"><span class="bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-full text-xs font-semibold">{{ e.codigo }}</span></td>
              <td class="px-6 py-4 font-semibold text-gray-900">{{ e.nombre }}</td>
              <td class="px-6 py-4 text-gray-500">{{ e.correo }}</td>
              <td class="px-6 py-4">
                <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold"
                  [class]="e.grado?.nivel === 'PRIMARIA' ? 'bg-blue-50 text-blue-700' : 'bg-purple-50 text-purple-700'">
                  {{ e.grado?.nombre }}
                </span>
              </td>
              <td class="px-6 py-4 text-right">
                <div class="flex items-center justify-end gap-2">
                  <a [routerLink]="['/estudiantes/editar', e.id]" class="px-3 py-1.5 text-xs font-semibold border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors">Editar</a>
                  <button (click)="eliminar(e)" [disabled]="deletingId === e.id"
                    class="px-3 py-1.5 text-xs font-semibold border border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50">
                    {{ deletingId === e.id ? '...' : 'Eliminar' }}
                  </button>
                </div>
              </td>
            </tr>
            <tr *ngIf="estudiantes.length === 0">
              <td colspan="5" class="px-6 py-12 text-center text-gray-400">No hay estudiantes registrados</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  `
})
export class EstudiantesListComponent implements OnInit {
  estudiantes: Estudiante[] = [];
  loading = false;
  error = '';
  deletingId: number | null = null;

  constructor(private service: EstudianteService, private router: Router) {}

  ngOnInit(): void {
    this.loading = true;
    this.service.listar().subscribe({
      next: data => { this.estudiantes = data; this.loading = false; },
      error: (e: HttpErrorResponse) => {
        if (e.status === 401) { localStorage.clear(); this.router.navigate(['/login']); return; }
        this.error = 'Error al cargar estudiantes'; this.loading = false;
      }
    });
  }

  eliminar(e: Estudiante): void {
    if (!confirm(`¿Eliminar al estudiante "${e.nombre}"?`)) return;
    this.deletingId = e.id;
    this.service.eliminar(e.id).subscribe({
      next: () => { this.estudiantes = this.estudiantes.filter(x => x.id !== e.id); this.deletingId = null; },
      error: () => { this.error = 'No se pudo eliminar'; this.deletingId = null; }
    });
  }
}
