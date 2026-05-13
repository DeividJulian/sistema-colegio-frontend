// ── Grado ──────────────────────────────────────────────
export type NivelGrado = 'PRIMARIA' | 'SECUNDARIA';
export interface Grado {
  id: number;
  nombre: string;
  nivel: NivelGrado;
}

// ── Materia ────────────────────────────────────────────
export interface Materia {
  id: number;
  codigo: string;
  nombre: string;
  descripcion?: string;
}

// ── Docente ────────────────────────────────────────────
export interface Docente {
  id: number;
  cedula: string;
  nombre: string;
  correo: string;
  telefono: string;
}

// ── Estudiante ─────────────────────────────────────────
export interface Estudiante {
  id: number;
  codigo: string;
  nombre: string;
  correo: string;
  grado: Grado;
}

// ── Actividad ──────────────────────────────────────────
export type TipoActividad = 'QUIZ' | 'TALLER' | 'EXAMEN' | 'PROYECTO' | 'TAREA';
export interface Actividad {
  id: number;
  titulo: string;
  tipo: TipoActividad;
  valorMaximo: number;
  fechaLimite: string;
  materia: Materia;
  docente: Docente;
}

// ── Asignacion ─────────────────────────────────────────
export type EstadoAsignacion = 'PENDIENTE' | 'ENTREGADO' | 'CALIFICADO';
export interface Asignacion {
  id: number;
  estudiante: Estudiante;
  actividad: Actividad;
  estado: EstadoAsignacion;
  nota?: number;
  fechaEntrega?: string;
}

// ── Auth ───────────────────────────────────────────────
export interface LoginRequest { usuario: string; contrasena: string; }
export interface LoginResponse { token: string; refreshToken: string; rol: string; }

// ── Opciones para selects ─────────────────────────────
export const NIVELES_GRADO = [
  { value: 'PRIMARIA', label: 'Primaria' },
  { value: 'SECUNDARIA', label: 'Secundaria' }
];

export const TIPOS_ACTIVIDAD = [
  { value: 'QUIZ', label: 'Quiz' },
  { value: 'TALLER', label: 'Taller' },
  { value: 'EXAMEN', label: 'Examen' },
  { value: 'PROYECTO', label: 'Proyecto' },
  { value: 'TAREA', label: 'Tarea' }
];

export const ESTADOS_ASIGNACION = [
  { value: 'PENDIENTE', label: 'Pendiente' },
  { value: 'ENTREGADO', label: 'Entregado' },
  { value: 'CALIFICADO', label: 'Calificado' }
];
