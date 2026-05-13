import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { Docente } from '../../models/models';
import { DocenteService } from '../../services/entity.services';

@Component({
  selector: 'app-docentes-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="p-8">
      <nav class="text-sm text-gray-400 mb-4">Dashboard <span class="mx-2">›</span> <span class="text-gray-700 font-medium">Docentes</span></nav>
      <div class="flex items-center justify-between mb-6">
        <div>
          <h1 class="text-3xl font-bold text-gray-900">👨‍🏫 Docentes</h1>
          <p class="text-gray-500 text-sm mt-1">Gestiona los docentes de la institución</p>
        </div>
        <a routerLink="/docentes/nuevo" class="bg-slate-900 hover:bg-slate-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors">
          + Nuevo Docente
        </a>
      </div>
      <div *ngIf="loading" class="flex justify-center py-20"><div class="animate-spin rounded-full h-10 w-10 border-b-2 border-slate-900"></div></div>
      <div *ngIf="error" class="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm mb-4">{{ error }}</div>
      <div *ngIf="!loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <div *ngFor="let d of docentes" class="bg-white rounded-2xl border border-gray-200 p-6 hover:shadow-md transition-shadow">
          <div class="flex items-start justify-between mb-3">
            <div class="w-12 h-12 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-sm">
              {{ getInitials(d.nombre) }}
            </div>
            <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-green-50 text-green-600 border border-green-200">ACTIVO</span>
          </div>
          <p class="font-bold text-gray-900">{{ d.nombre }}</p>
          <p class="text-xs text-gray-400 mb-3">C.C. {{ d.cedula }}</p>
          <ul class="space-y-1 text-sm text-gray-500 mb-5">
            <li class="flex items-center gap-2">✉️ <a href="mailto:{{d.correo}}" class="hover:underline truncate">{{ d.correo }}</a></li>
            <li class="flex items-center gap-2">📞 {{ d.telefono }}</li>
          </ul>
          <div class="flex gap-2">
            <a [routerLink]="['/docentes/editar', d.id]" class="flex-1 text-center text-xs font-semibold border border-gray-200 py-1.5 rounded-lg hover:bg-gray-100 transition-colors">Editar</a>
            <button (click)="eliminar(d)" [disabled]="deletingId === d.id"
              class="flex items-center justify-center w-9 h-9 border border-red-200 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50">
              <span *ngIf="deletingId !== d.id">🗑️</span>
              <svg *ngIf="deletingId === d.id" class="animate-spin h-4 w-4 text-red-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
              </svg>
            </button>
          </div>
        </div>
        <div *ngIf="docentes.length === 0 && !loading" class="col-span-3 text-center py-20 text-gray-400">
          No hay docentes registrados
        </div>
      </div>
    </section>
  `
})
export class DocentesListComponent implements OnInit {
  docentes: Docente[] = [];
  loading = false;
  error = '';
  deletingId: number | null = null;

  constructor(private service: DocenteService, private router: Router) {}

  ngOnInit(): void {
    this.loading = true;
    this.service.listar().subscribe({
      next: data => { this.docentes = data; this.loading = false; },
      error: (e: HttpErrorResponse) => {
        if (e.status === 401) { localStorage.clear(); this.router.navigate(['/login']); return; }
        this.error = 'Error al cargar docentes'; this.loading = false;
      }
    });
  }

  getInitials(nombre: string): string {
    return nombre.split(' ').slice(0,2).map(w => w[0].toUpperCase()).join('');
  }

  eliminar(d: Docente): void {
    if (!confirm(`¿Eliminar al docente "${d.nombre}"?`)) return;
    this.deletingId = d.id;
    this.service.eliminar(d.id).subscribe({
      next: () => { this.docentes = this.docentes.filter(x => x.id !== d.id); this.deletingId = null; },
      error: () => { this.error = 'No se pudo eliminar'; this.deletingId = null; }
    });
  }
}
