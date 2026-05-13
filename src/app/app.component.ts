import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  template: `
    <div class="flex min-h-screen bg-gray-50" *ngIf="authService.isLoggedIn(); else noAuth">
      <!-- Sidebar -->
      <aside class="w-64 bg-slate-900 text-white flex flex-col fixed h-full z-10">
        <div class="p-6 border-b border-slate-700">
          <h1 class="text-lg font-bold text-white leading-tight">Sistema de</h1>
          <h1 class="text-lg font-bold text-blue-400 leading-tight">Asignaciones</h1>
          <p class="text-xs text-slate-400 mt-1">Institución Educativa</p>
        </div>
        <nav class="flex-1 p-4 space-y-1 overflow-y-auto">
          <a routerLink="/" routerLinkActive="bg-slate-700" [routerLinkActiveOptions]="{exact:true}"
             class="flex items-center gap-3 px-3 py-2 rounded-lg text-sm hover:bg-slate-700 transition-colors">
            <span>🏠</span> Dashboard
          </a>
          <div class="pt-2 pb-1">
            <p class="text-xs font-semibold text-slate-500 uppercase px-3">Configuración</p>
          </div>
          <a routerLink="/grados" routerLinkActive="bg-slate-700"
             class="flex items-center gap-3 px-3 py-2 rounded-lg text-sm hover:bg-slate-700 transition-colors">
            <span>🎓</span> Grados
          </a>
          <a routerLink="/materias" routerLinkActive="bg-slate-700"
             class="flex items-center gap-3 px-3 py-2 rounded-lg text-sm hover:bg-slate-700 transition-colors">
            <span>📚</span> Materias
          </a>
          <a routerLink="/docentes" routerLinkActive="bg-slate-700"
             class="flex items-center gap-3 px-3 py-2 rounded-lg text-sm hover:bg-slate-700 transition-colors">
            <span>👨‍🏫</span> Docentes
          </a>
          <div class="pt-2 pb-1">
            <p class="text-xs font-semibold text-slate-500 uppercase px-3">Académico</p>
          </div>
          <a routerLink="/estudiantes" routerLinkActive="bg-slate-700"
             class="flex items-center gap-3 px-3 py-2 rounded-lg text-sm hover:bg-slate-700 transition-colors">
            <span>🧑‍🎒</span> Estudiantes
          </a>
          <a routerLink="/actividades" routerLinkActive="bg-slate-700"
             class="flex items-center gap-3 px-3 py-2 rounded-lg text-sm hover:bg-slate-700 transition-colors">
            <span>📝</span> Actividades
          </a>
          <a routerLink="/asignaciones" routerLinkActive="bg-slate-700"
             class="flex items-center gap-3 px-3 py-2 rounded-lg text-sm hover:bg-slate-700 transition-colors">
            <span>📋</span> Asignaciones
          </a>
        </nav>
        <div class="p-4 border-t border-slate-700">
          <button (click)="logout()" class="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-slate-700 transition-colors">
            <span>🚪</span> Cerrar sesión
          </button>
        </div>
      </aside>
      <!-- Main content -->
      <main class="ml-64 flex-1 overflow-auto">
        <router-outlet></router-outlet>
      </main>
    </div>
    <ng-template #noAuth>
      <router-outlet></router-outlet>
    </ng-template>
  `
})
export class AppComponent {
  constructor(public authService: AuthService, private router: Router) {}
  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
