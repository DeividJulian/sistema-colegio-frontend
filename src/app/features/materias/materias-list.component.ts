import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { Materia } from '../../models/models';
import { MateriaService } from '../../services/entity.services';

@Component({
  selector: 'app-materias-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="p-8">
      <nav class="text-sm text-gray-400 mb-4">Dashboard <span class="mx-2">›</span> <span class="text-gray-700 font-medium">Materias</span></nav>
      <div class="flex items-center justify-between mb-6">
        <div>
          <h1 class="text-3xl font-bold text-gray-900">📚 Materias</h1>
          <p class="text-gray-500 text-sm mt-1">Gestiona las materias académicas</p>
        </div>
        <a routerLink="/materias/nuevo" class="bg-slate-900 hover:bg-slate-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors">
          + Nueva Materia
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
              <th class="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Descripción</th>
              <th class="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            <tr *ngFor="let m of materias" class="hover:bg-gray-50 transition-colors">
              <td class="px-6 py-4"><span class="bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full text-xs font-semibold">{{ m.codigo }}</span></td>
              <td class="px-6 py-4 font-semibold text-gray-900">{{ m.nombre }}</td>
              <td class="px-6 py-4 text-gray-500 max-w-xs truncate">{{ m.descripcion || '—' }}</td>
              <td class="px-6 py-4 text-right">
                <div class="flex items-center justify-end gap-2">
                  <a [routerLink]="['/materias/editar', m.id]" class="px-3 py-1.5 text-xs font-semibold border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors">Editar</a>
                  <button (click)="eliminar(m)" [disabled]="deletingId === m.id"
                    class="px-3 py-1.5 text-xs font-semibold border border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50">
                    {{ deletingId === m.id ? '...' : 'Eliminar' }}
                  </button>
                </div>
              </td>
            </tr>
            <tr *ngIf="materias.length === 0">
              <td colspan="4" class="px-6 py-12 text-center text-gray-400">No hay materias registradas</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  `
})
export class MateriasListComponent implements OnInit {
  materias: Materia[] = [];
  loading = false;
  error = '';
  deletingId: number | null = null;

  constructor(private service: MateriaService, private router: Router) {}

  ngOnInit(): void {
    this.loading = true;
    this.service.listar().subscribe({
      next: data => { this.materias = data; this.loading = false; },
      error: (e: HttpErrorResponse) => {
        if (e.status === 401) { localStorage.clear(); this.router.navigate(['/login']); return; }
        this.error = 'Error al cargar materias'; this.loading = false;
      }
    });
  }

  eliminar(m: Materia): void {
    if (!confirm(`¿Eliminar la materia "${m.nombre}"?`)) return;
    this.deletingId = m.id;
    this.service.eliminar(m.id).subscribe({
      next: () => { this.materias = this.materias.filter(x => x.id !== m.id); this.deletingId = null; },
      error: () => { this.error = 'No se pudo eliminar'; this.deletingId = null; }
    });
  }
}
