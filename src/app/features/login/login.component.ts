import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html'
})
export class LoginComponent implements OnInit {
  form!: FormGroup;
  loading = false;
  error = '';

  constructor(private fb: FormBuilder, private authService: AuthService, private router: Router) {}

  ngOnInit(): void {
    if (this.authService.isLoggedIn()) { this.router.navigate(['/']); return; }
    this.form = this.fb.group({
      usuario: ['', [Validators.required]],
      contrasena: ['', [Validators.required, Validators.minLength(4)]]
    });
  }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true; this.error = '';
    this.authService.login(this.form.value).subscribe({
      next: (resp) => {
        localStorage.setItem('token', resp.token);
        localStorage.setItem('refreshToken', resp.refreshToken);
        localStorage.setItem('rol', resp.rol);
        this.router.navigate(['/']);
      },
      error: () => { this.loading = false; this.error = 'Usuario o contraseña incorrectos'; }
    });
  }
  get usuario() { return this.form.get('usuario'); }
  get contrasena() { return this.form.get('contrasena'); }
}
