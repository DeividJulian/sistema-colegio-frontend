import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="p-8">
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p class="text-gray-500 mt-1">Bienvenido al Sistema de Asignaciones Evaluativas</p>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <a *ngFor="let card of cards" [routerLink]="card.link"
           class="bg-white rounded-2xl border border-gray-200 p-6 hover:shadow-md transition-all flex items-center gap-5 group">
          <div class="text-4xl">{{ card.icon }}</div>
          <div>
            <p class="font-bold text-gray-900 text-base">{{ card.title }}</p>
            <p class="text-sm text-gray-500">{{ card.desc }}</p>
          </div>
        </a>
      </div>
    </section>
  `
})
export class DashboardComponent {
  cards = [
    { icon: '🎓', title: 'Grados', desc: 'Gestionar grados escolares', link: '/grados' },
    { icon: '📚', title: 'Materias', desc: 'Gestionar materias académicas', link: '/materias' },
    { icon: '👨‍🏫', title: 'Docentes', desc: 'Gestionar docentes', link: '/docentes' },
    { icon: '🧑‍🎒', title: 'Estudiantes', desc: 'Gestionar estudiantes', link: '/estudiantes' },
    { icon: '📝', title: 'Actividades', desc: 'Gestionar actividades evaluativas', link: '/actividades' },
    { icon: '📋', title: 'Asignaciones', desc: 'Asignar y calificar actividades', link: '/asignaciones' },
  ];
}
