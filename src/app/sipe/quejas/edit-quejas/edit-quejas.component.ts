import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { QuejasService } from '../service/quejas.service';

@Component({
  selector: 'app-edit-quejas',
  templateUrl: './edit-quejas.component.html',
  styleUrls: ['./edit-quejas.component.scss']
})
export class EditQuejasComponent implements OnInit {

  // ------- Datos visibles del usuario 
  public foto: string = '';          // fotouser
  public name: string = '';          // nameuser
  public email: string = '';         // email 
  public id_usuario: string = '';    // id 

  public departamento: string = '';
  public puesto: string = '';
  public role_name: string = '';
  public created_at: string = '';

  // ------- Campos EDITABLES del reporte de queja/sugerencia
  public tipo: string = '';           // 'queja' | 'sugerencia'
  public descripcion: string = '';    // requerido
  public telefono: string = '';       // opcional
  public correo: string = '';         // opcional

  // ------- Flags UI
  valid_form: boolean = false;
  valid_form_success: boolean = false;
  text_validation: any = null;
  

  // ------- Param
  queja_id: any;

  constructor(
    public quejasService: QuejasService,
    public activedRoute: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    this.activedRoute.params.subscribe((resp: any) => {
      this.queja_id = resp?.id;
    });
    this.showQuejas();
  }

  // Cargar datos del reporte
  showQuejas() {
    if (!this.queja_id) return;

    this.quejasService.showQuejas(this.queja_id).subscribe((resp: any) => {
      // resp.reporte proviene del Resource ReportequejasResource
      const r = resp?.reporte;
      if (!r) return;

      // Campos de lectura
      this.foto = r.fotouser || '';
      this.name = r.nameuser || '';
      this.email = r.email || '';
      this.id_usuario = r.id_usuario || ''; 
      this.departamento = r.departamento || '';
      this.puesto = r.puesto || '';
      this.role_name = r.role_name || '';
      this.created_at = r.created_at || '';

      // Campos editables
      this.tipo = (r.tipo || '').toLowerCase(); // normaliza
      this.descripcion = r.descripcion || '';
      this.telefono = r.telefono || '';
      this.correo = r.email || ''; //muestra user por defecto
    });
  }

  // Guardar cambios
  save() {
    this.disabled();

    // Validaciones básicas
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

    // Payload esperado por ReportequejasController@update
    const payload: any = {
      tipo: String(this.tipo).toLowerCase(),
      descripcion: this.descripcion,
      telefono: this.telefono || null,
      correo: this.correo || null,
    };

    this.quejasService.editQuejas(payload, this.queja_id).subscribe({
      next: (resp: any) => {
        if (resp?.message == 403) {
          this.text_validation = resp?.message_text || 'No fue posible actualizar la queja/sugerencia.';
          this.valid_form = true;
          return;
        }
        this.valid_form_success = true;
      },
      error: (err: any) => {
        const apiMsg = err?.error?.message_text || err?.error?.message || 'Ocurrió un error inesperado.';
        this.text_validation = typeof apiMsg === 'string' ? apiMsg : 'No fue posible actualizar la queja/sugerencia.';
        this.valid_form = true;
      }
    });
  }

  disabled() {
    this.valid_form = false;
    this.valid_form_success = false;
    this.text_validation = null;
  }
}
