import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Grado, Materia, Docente, Estudiante, Actividad, Asignacion } from '../models/models';

// ── Grado ──────────────────────────────────────────────
@Injectable({ providedIn: 'root' })
export class GradoService {
  private url = `${environment.apiUrl}/grados`;
  constructor(private http: HttpClient) {}
  listar(): Observable<Grado[]> { return this.http.get<Grado[]>(this.url); }
  buscarPorId(id: number): Observable<Grado> { return this.http.get<Grado>(`${this.url}/${id}`); }
  crear(g: Omit<Grado,'id'>): Observable<Grado> { return this.http.post<Grado>(this.url, g); }
  actualizar(id: number, g: Omit<Grado,'id'>): Observable<Grado> { return this.http.put<Grado>(`${this.url}/${id}`, g); }
  eliminar(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
}

// ── Materia ────────────────────────────────────────────
@Injectable({ providedIn: 'root' })
export class MateriaService {
  private url = `${environment.apiUrl}/materias`;
  constructor(private http: HttpClient) {}
  listar(): Observable<Materia[]> { return this.http.get<Materia[]>(this.url); }
  buscarPorId(id: number): Observable<Materia> { return this.http.get<Materia>(`${this.url}/${id}`); }
  crear(m: Omit<Materia,'id'>): Observable<Materia> { return this.http.post<Materia>(this.url, m); }
  actualizar(id: number, m: Omit<Materia,'id'>): Observable<Materia> { return this.http.put<Materia>(`${this.url}/${id}`, m); }
  eliminar(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
}

// ── Docente ────────────────────────────────────────────
@Injectable({ providedIn: 'root' })
export class DocenteService {
  private url = `${environment.apiUrl}/docentes`;
  constructor(private http: HttpClient) {}
  listar(): Observable<Docente[]> { return this.http.get<Docente[]>(this.url); }
  buscarPorId(id: number): Observable<Docente> { return this.http.get<Docente>(`${this.url}/${id}`); }
  crear(d: Omit<Docente,'id'>): Observable<Docente> { return this.http.post<Docente>(this.url, d); }
  actualizar(id: number, d: Omit<Docente,'id'>): Observable<Docente> { return this.http.put<Docente>(`${this.url}/${id}`, d); }
  eliminar(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
}

// ── Estudiante ─────────────────────────────────────────
@Injectable({ providedIn: 'root' })
export class EstudianteService {
  private url = `${environment.apiUrl}/estudiantes`;
  constructor(private http: HttpClient) {}
  listar(): Observable<Estudiante[]> { return this.http.get<Estudiante[]>(this.url); }
  buscarPorId(id: number): Observable<Estudiante> { return this.http.get<Estudiante>(`${this.url}/${id}`); }
  crear(e: any): Observable<Estudiante> { return this.http.post<Estudiante>(this.url, e); }
  actualizar(id: number, e: any): Observable<Estudiante> { return this.http.put<Estudiante>(`${this.url}/${id}`, e); }
  eliminar(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
}

// ── Actividad ──────────────────────────────────────────
@Injectable({ providedIn: 'root' })
export class ActividadService {
  private url = `${environment.apiUrl}/actividades`;
  constructor(private http: HttpClient) {}
  listar(): Observable<Actividad[]> { return this.http.get<Actividad[]>(this.url); }
  buscarPorId(id: number): Observable<Actividad> { return this.http.get<Actividad>(`${this.url}/${id}`); }
  crear(a: any): Observable<Actividad> { return this.http.post<Actividad>(this.url, a); }
  actualizar(id: number, a: any): Observable<Actividad> { return this.http.put<Actividad>(`${this.url}/${id}`, a); }
  eliminar(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
}

// ── Asignacion ─────────────────────────────────────────
@Injectable({ providedIn: 'root' })
export class AsignacionService {
  private url = `${environment.apiUrl}/asignaciones`;
  constructor(private http: HttpClient) {}
  listar(): Observable<Asignacion[]> { return this.http.get<Asignacion[]>(this.url); }
  buscarPorId(id: number): Observable<Asignacion> { return this.http.get<Asignacion>(`${this.url}/${id}`); }
  crear(a: any): Observable<Asignacion> { return this.http.post<Asignacion>(this.url, a); }
  actualizar(id: number, a: any): Observable<Asignacion> { return this.http.put<Asignacion>(`${this.url}/${id}`, a); }
  eliminar(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
}
