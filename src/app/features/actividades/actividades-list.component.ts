import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { Actividad } from '../../models/models';
import { ActividadService } from '../../services/entity.services';

@Component({
  selector: 'app-actividades-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="p-8">
      <nav class="text-sm text-gray-400 mb-4">Dashboard <span class="mx-2">›</span> <span class="text-gray-700 font-medium">Actividades</span></nav>
      <div class="flex items-center justify-between mb-6">
        <div>
          <h1 class="text-3xl font-bold text-gray-900">📝 Actividades Evaluativas</h1>
          <p class="text-gray-500 text-sm mt-1">Gestiona las actividades para evaluación</p>
        </div>
        <a routerLink="/actividades/nuevo" class="bg-slate-900 hover:bg-slate-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors">
          + Nueva Actividad
        </a>
      </div>
      <div *ngIf="loading" class="flex justify-center py-20"><div class="animate-spin rounded-full h-10 w-10 border-b-2 border-slate-900"></div></div>
      <div *ngIf="error" class="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm mb-4">{{ error }}</div>
      <div *ngIf="!loading" class="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <table class="w-full text-sm">
          <thead class="bg-gray-50 border-b border-gray-200">
            <tr>
              <th class="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Título</th>
              <th class="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Tipo</th>
              <th class="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Materia</th>
              <th class="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Docente</th>
              <th class="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Valor</th>
              <th class="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Fecha Límite</th>
              <th class="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            <tr *ngFor="let a of actividades" class="hover:bg-gray-50 transition-colors">
              <td class="px-6 py-4 font-semibold text-gray-900">{{ a.titulo }}</td>
              <td class="px-6 py-4">
                <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold" [class]="tipoClass(a.tipo)">{{ a.tipo }}</span>
              </td>
              <td class="px-6 py-4 text-gray-600">{{ a.materia?.nombre }}</td>
              <td class="px-6 py-4 text-gray-600">{{ a.docente?.nombre }}</td>
              <td class="px-6 py-4 font-semibold text-gray-900">{{ a.valorMaximo }} pts</td>
              <td class="px-6 py-4 text-gray-500">{{ a.fechaLimite }}</td>
              <td class="px-6 py-4 text-right">
                <div class="flex items-center justify-end gap-2">
                  <a [routerLink]="['/actividades/editar', a.id]" class="px-3 py-1.5 text-xs font-semibold border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors">Editar</a>
                  <button (click)="eliminar(a)" [disabled]="deletingId === a.id"
                    class="px-3 py-1.5 text-xs font-semibold border border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50">
                    {{ deletingId === a.id ? '...' : 'Eliminar' }}
                  </button>
                </div>
              </td>
            </tr>
            <tr *ngIf="actividades.length === 0">
              <td colspan="7" class="px-6 py-12 text-center text-gray-400">No hay actividades registradas</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  `
})
export class ActividadesListComponent implements OnInit {
  actividades: Actividad[] = [];
  loading = false;
  error = '';
  deletingId: number | null = null;

  constructor(private service: ActividadService, private router: Router) {}

  ngOnInit(): void {
    this.loading = true;
    this.service.listar().subscribe({
      next: data => { this.actividades = data; this.loading = false; },
      error: (e: HttpErrorResponse) => {
        if (e.status === 401) { localStorage.clear(); this.router.navigate(['/login']); return; }
        this.error = 'Error al cargar actividades'; this.loading = false;
      }
    });
  }

  tipoClass(tipo: string): string {
    const map: Record<string, string> = {
      'QUIZ': 'bg-yellow-50 text-yellow-700',
      'TALLER': 'bg-blue-50 text-blue-700',
      'EXAMEN': 'bg-red-50 text-red-700',
      'PROYECTO': 'bg-purple-50 text-purple-700',
      'TAREA': 'bg-green-50 text-green-700'
    };
    return map[tipo] || 'bg-gray-50 text-gray-700';
  }

  eliminar(a: Actividad): void {
    if (!confirm(`¿Eliminar la actividad "${a.titulo}"?`)) return;
    this.deletingId = a.id;
    this.service.eliminar(a.id).subscribe({
      next: () => { this.actividades = this.actividades.filter(x => x.id !== a.id); this.deletingId = null; },
      error: () => { this.error = 'No se pudo eliminar'; this.deletingId = null; }
    });
  }
}
