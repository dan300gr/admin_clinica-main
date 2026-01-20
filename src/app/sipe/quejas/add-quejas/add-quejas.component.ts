import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { QuejasService } from '../service/quejas.service';

@Component({
  selector: 'app-add-quejas',
  templateUrl: './add-quejas.component.html',
  styleUrls: ['./add-quejas.component.scss']
})
export class AddQuejasComponent {

  public USER: any = localStorage.getItem('user');
  public user: any;
  public id_usuario: string = '';

  // Variables de QUEJAS / SUGERENCIAS
  public tipo: string = '';           // 'queja' | 'sugerencia'
  public descripcion: string = '';
  public telefono: string = '';
  public correo: string = '';

  // Validación / UI
  valid_form: boolean = false;
  valid_form_success: boolean = false;
  text_validation: string | null = null;
  valid_success: string | null = null;
  valid: string | null = null;

  constructor(
    public QuejasService: QuejasService,
    private router: Router, // 👈 para redirigir
  ) {
    try {
      this.user = JSON.parse(this.USER || 'null');
      this.id_usuario = this.user?.id ?? '';
    } catch {
      this.user = null;
      this.id_usuario = '';
    }
  }

  // Limpia mensajes
  disabled() {
    this.valid_form = false;
    this.valid_form_success = false;
    this.text_validation = null;
    this.valid_success = null;
    this.valid = null;
  }

  // Guardar queja/sugerencia
  save() {
    this.disabled();

    // Validación mínima en frontend
    if (!this.id_usuario) {
      this.text_validation = 'No se encontró el usuario en sesión.';
      this.valid_form = true;
      return;
    }
    if (!this.tipo) {
      this.text_validation = 'Selecciona el tipo: queja o sugerencia.';
      this.valid_form = true;
      return;
    }
    if (!this.descripcion?.trim()) {
      this.text_validation = 'La descripción es obligatoria.';
      this.valid_form = true;
      return;
    }
    if (this.correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.correo)) {
      this.text_validation = 'El correo no es válido.';
      this.valid_form = true;
      return;
    }
    if (this.telefono && !/^[0-9+\-()\s]{7,30}$/.test(this.telefono)) {
      this.text_validation = 'El teléfono no es válido (7 a 30 caracteres, admite + - ( ) y espacios).';
      this.valid_form = true;
      return;
    }

    // Payload esperado por el backend (ReportequejasController@store)
    const payload = {
      user_id: this.id_usuario,
      tipo: String(this.tipo).toLowerCase(),
      descripcion: this.descripcion,
      telefono: this.telefono || null,
      correo: this.correo || null,
    };

    // Llamado al servicio
    this.QuejasService.storeQuejas(payload).subscribe({
      next: (resp: any) => {
        if (resp?.message == 403) {
          this.text_validation = resp?.message_text || 'No fue posible guardar tu queja/sugerencia.';
          this.valid_form = true;
          return;
        }
        // Éxito
        this.valid_form_success = true;
        this.valid_success = '¡Tu queja/sugerencia se guardó correctamente!';
        this.resetForm();

        // 👇 Redirige al listado después de un breve delay
        setTimeout(() => {
          this.router.navigate(['/quejas/list-quejas']);
        }, 1200);
      },
      error: (err: any) => {
        const apiMsg = err?.error?.message_text || err?.error?.message || 'Ocurrió un error inesperado.';
        this.text_validation = typeof apiMsg === 'string' ? apiMsg : 'No fue posible guardar tu queja/sugerencia.';
        this.valid_form = true;
      }
    });
  }

  // Reset de campos
  resetForm() {
    this.tipo = '';
    this.descripcion = '';
    this.telefono = '';
    this.correo = '';
    // Limpia mensajes después de un tiempo (opcional)
    setTimeout(() => this.disabled(), 2500);
  }
}
