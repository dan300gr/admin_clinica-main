import { Component } from '@angular/core';
import { VisitasService } from '../service/visitas.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-edit-visitas',
  templateUrl: './edit-visitas.component.html',
  styleUrls: ['./edit-visitas.component.scss']
})
export class EditVisitasComponent {

  private readonly _currentDate = new Date();
  readonly minDate = new Date(this._currentDate.getFullYear(), this._currentDate.getMonth(), this._currentDate.getDate());
  readonly maxDate = new Date(this._currentDate.getFullYear(), this._currentDate.getMonth() + 1, this._currentDate.getDate() + 15);

  public foto: string = "";
  public name: string = "";
  public email: string = "";
  public id_usuario: string = "";

  public departamento: string = "";
  public puesto: string = "";
  public role: string = "";
  public empresa: string = "";

  public motivo: string = "";
  public fecha_visita: string = "";
  public nombre_visita: string = "";
  public estacionamiento: string = "";
  public id_proveedor: string = "";
  public hora_visita: string = "";
  public fecha_completa: string = "";
  public cantidad: number = 0;
  public solicito_sala: number = 0;
  
  public proveedores: any = [];

  valid_form: boolean = false;
  valid_form_success: boolean = false;
  text_validation: any = null;

  visitas_id: any;

  constructor(
    public visitasService: VisitasService,
    public activedRoute: ActivatedRoute,

  ) { }

  ngOnInit(): void {
    this.activedRoute.params.subscribe((resp: any) => {
      this.visitas_id = resp.id;
      console.log(resp.id);
      
    });

    this.visitasService.listConfig().subscribe((resp: any) => {
      console.log(resp.proveedor);
      this.proveedores = resp.proveedor.data;
    })

    this.showVisitas();
  }

  showVisitas() {
    this.visitasService.showVisita(this.visitas_id).subscribe((resp: any) => {

      console.log(resp);

      this.foto = resp.reporte.fotouser;
      this.name = resp.reporte.nameuser;
      this.email = resp.reporte.email;
      this.id_usuario = resp.reporte.id_usuario;

      this.departamento = resp.reporte.departamento;
      this.puesto = resp.reporte.puesto;
      this.role = resp.reporte.role_name;
      this.empresa = resp.reporte.empresa;

      this.motivo = resp.reporte.motivo_visita;
      this.fecha_visita = new Date(resp.reporte.fecha_visita).toISOString();
      this.hora_visita = resp.reporte.hora_visita;
      this.nombre_visita = resp.reporte.nombre_visita;
      this.estacionamiento = resp.reporte.estacionamiento_visita;
      this.id_proveedor = resp.reporte.id_proveedor;
      this.cantidad = resp.reporte.cantidad;
      this.solicito_sala = resp.reporte.solicito_sala;
      
      console.log(this.fecha_visita);
      
    })
  }
  
  save() {
    let formdata = new FormData();
    
    // formdata.append("foto", this.foto);
    // formdata.append("name", this.name);
    // formdata.append("email", this.email);
    // formdata.append("id_usuario", this.id_usuario);

    // formdata.append("departamento", this.departamento);
    // formdata.append("puesto", this.puesto);
    // formdata.append("role", this.role);
    // formdata.append("empresa", this.empresa);
    this.fecha_completa = this.getFechaHoraInicial();
    
    console.log(this.estacionamiento);

    formdata.append("motivo", this.motivo);
    formdata.append("fecha_visita", this.fecha_completa);
    formdata.append("hora_visita", this.hora_visita);
    formdata.append("nombre_visita", this.nombre_visita);
    formdata.append("estacionamiento", this.estacionamiento);
    formdata.append("id_proveedor", this.id_proveedor);
    formdata.append("cantidad", this.cantidad+'');
    formdata.append("solicito_sala", this.solicito_sala+'');


    this.valid_form = false;

    formdata.forEach((value, key) => {
      if (!value) {
        this.valid_form = true;
        console.log(`${key} está vacío`);
        return;
      }
    });

    this.valid_form_success = false;
    this.text_validation = null;

    this.visitasService.editVisita(formdata, this.visitas_id).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.text_validation = resp.message_text;
        return;
      }
      this.valid_form_success = true;
    });


  }

  validarHora() {

    const [horas, minutos] = this.hora_visita.split(':').map(Number);
    if (horas < 9 || horas > 18 || (horas === 18 && minutos > 0)) {
      // Si la hora está fuera del rango, puedes restablecerla o mostrar un mensaje
      // alert('Por favor, selecciona una hora entre las 9:00 y las 18:00.');
      this.text_validation = 'Por favor, selecciona una hora entre las 9:00 y las 18:00.';
      this.hora_visita = '';  // Opcionalmente, restablece la hora
    }
  }

  getFechaHoraInicial(): string {
    if (this.fecha_visita && this.hora_visita) {
      const [hours, minutes] = this.hora_visita.split(':').map(Number);
      const combinedDateTime = new Date(this.fecha_visita);
      combinedDateTime.setHours(hours, minutes);
      return combinedDateTime + '';
    }
    return '';
  }

  disabled() {
    this.valid_form = false;
    this.valid_form_success = false;
    this.text_validation = null;
  }
} 
