import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Auth } from '../../../core/services/auth';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  username: string = '';
  password: string = '';

  mensaje: string = '';

  constructor(
  private authService: Auth,
  private router: Router
) {}

  iniciarSesion(event: Event): void {

    event.preventDefault();

    this.mensaje = '';

    this.authService.login(this.username, this.password).subscribe({

      next: (respuesta) => {
        console.log('Login exitoso:', respuesta);
        this.mensaje = '¡Bienvenido ' + respuesta.username + '!';

        if (respuesta.rol === 'ADMIN') {
          this.router.navigate(['/admin/dashboard']);
        } else if (respuesta.rol === 'USER') {
          this.router.navigate(['/paciente/dashboard']);
        }
      },

      error: (error) => {

        console.error('Error de autenticación:', error);

        this.mensaje = 'Usuario o contraseña incorrectos.';

      }

    });

  }

}
