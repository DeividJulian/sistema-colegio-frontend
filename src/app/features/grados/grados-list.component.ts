import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { Grado, NIVELES_GRADO } from '../../models/models';
import { GradoService } from '../../services/entity.services';

@Component({
  selector: 'app-grados-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="p-8">
      <nav class="text-sm text-gray-400 mb-4">Dashboard <span class="mx-2">›</span> <span class="text-gray-700 font-medium">Grados</span></nav>
      <div class="flex items-center justify-between mb-6">
        <div>
          <h1 class="text-3xl font-bold text-gray-900">🎓 Grados</h1>
          <p class="text-gray-500 text-sm mt-1">Gestiona los grados de la institución</p>
        </div>
        <a routerLink="/grados/nuevo" class="flex items-center gap-2 bg-slate-900 hover:bg-slate-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors">
          + Nuevo Grado
        </a>
      </div>
      <div *ngIf="loading" class="flex justify-center py-20"><div class="animate-spin rounded-full h-10 w-10 border-b-2 border-slate-900"></div></div>
      <div *ngIf="error" class="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm mb-4">{{ error }}</div>
      <div *ngIf="!loading" class="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <table class="w-full text-sm">
          <thead class="bg-gray-50 border-b border-gray-200">
            <tr>
              <th class="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">ID</th>
              <th class="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Nombre</th>
              <th class="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Nivel</th>
              <th class="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            <tr *ngFor="let g of grados" class="hover:bg-gray-50 transition-colors">
              <td class="px-6 py-4 text-gray-400 font-mono">#{{ g.id }}</td>
              <td class="px-6 py-4 font-semibold text-gray-900">{{ g.nombre }}</td>
              <td class="px-6 py-4">
                <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold"
                  [class]="g.nivel === 'PRIMARIA' ? 'bg-blue-50 text-blue-700' : 'bg-purple-50 text-purple-700'">
                  {{ g.nivel === 'PRIMARIA' ? 'Primaria' : 'Secundaria' }}
                </span>
              </td>
              <td class="px-6 py-4 text-right">
                <div class="flex items-center justify-end gap-2">
                  <a [routerLink]="['/grados/editar', g.id]" class="px-3 py-1.5 text-xs font-semibold border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors">Editar</a>
                  <button (click)="eliminar(g)" [disabled]="deletingId === g.id"
                    class="px-3 py-1.5 text-xs font-semibold border border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50">
                    {{ deletingId === g.id ? '...' : 'Eliminar' }}
                  </button>
                </div>
              </td>
            </tr>
            <tr *ngIf="grados.length === 0">
              <td colspan="4" class="px-6 py-12 text-center text-gray-400">No hay grados registrados</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  `
})
export class GradosListComponent implements OnInit {
  grados: Grado[] = [];
  loading = false;
  error = '';
  deletingId: number | null = null;

  constructor(private service: GradoService, private router: Router) {}

  ngOnInit(): void {
    this.loading = true;
    this.service.listar().subscribe({
      next: data => { this.grados = data; this.loading = false; },
      error: (e: HttpErrorResponse) => {
        if (e.status === 401) { localStorage.clear(); this.router.navigate(['/login']); return; }
        this.error = 'Error al cargar grados'; this.loading = false;
      }
    });
  }

  eliminar(g: Grado): void {
    if (!confirm(`¿Eliminar el grado "${g.nombre}"?`)) return;
    this.deletingId = g.id;
    this.service.eliminar(g.id).subscribe({
      next: () => { this.grados = this.grados.filter(x => x.id !== g.id); this.deletingId = null; },
      error: () => { this.error = 'No se pudo eliminar'; this.deletingId = null; }
    });
  }
}
