import { Component } from '@angular/core';
import { PermisosService } from '../service/permisos.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-edit-permisos',
  templateUrl: './edit-permisos.component.html',
  styleUrls: ['./edit-permisos.component.scss']
})
export class EditPermisosComponent {

  public foto: string = "";
  public name: string = "";
  public email: string = "";
  public id_usuario: string = "";

  public departamento: string = "";
  public puesto: string = "";
  public role_name: string = "";
  public empresa: string = "";

  public fecha_inicial: string = "";
  public fecha_final: string = "";
  public tipo_permiso: string = "";
  public motivo_permiso: string = "";

  public hora_inicial: string = "00:00";
  public hora_final: string = "00:00";
  // public evidencia_permiso: string = "";
  public imagen: any;

  // public estado_permiso: string = "";


  valid_form: boolean = false;
  valid_form_success: boolean = false;
  text_validation: any = null;


  // public selectedValue !: string;

  public imagen_prev: any = "assets/img/user-06.jpg";

  permiso_id: any;
  constructor(
    public permisoService: PermisosService,
    public activedRoute: ActivatedRoute,

  ) {

  }
  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    this.activedRoute.params.subscribe((resp: any) => {
      // console.log(resp.id);
      this.permiso_id = resp.id;
    });

    this.showPermiso();

  }

  showPermiso() {
    this.permisoService.showPermiso(this.permiso_id).subscribe((resp: any) => {
      console.log(resp);

      this.fecha_inicial = new Date(resp.reporte.fecha_inicial).toISOString();
      this.fecha_final = new Date(resp.reporte.fecha_final).toISOString();
      this.tipo_permiso = resp.reporte.tipo_permiso;
      
      this.imagen_prev = '';
      if (this.tipo_permiso == "Ausencia horas" || this.tipo_permiso == "Ausencia dias") {
        this.motivo_permiso = resp.reporte.motivo_permiso;
        this.hora_inicial = resp.reporte.hora_inicial;
        this.hora_final = resp.reporte.hora_final;
        this.imagen_prev = resp.reporte.evidencia_permiso;
      }


      this.foto = resp.reporte.fotouser;
      this.name = resp.reporte.nameuser;
      this.email = resp.reporte.email;
      this.id_usuario = resp.reporte.id_usuario;

      this.departamento = resp.reporte.departamento;
      this.puesto = resp.reporte.puesto;
      this.role_name = resp.reporte.role_name;
      this.empresa = resp.reporte.empresa;


      console.log(this.imagen_prev); 
    })
    
  }



  save() {

    let formdata = new FormData();

    formdata.append("fecha_inicial", this.fecha_inicial);
    formdata.append("fecha_final", this.tipo_permiso == "Ausencia horas" ? this.fecha_inicial : this.fecha_final);
    formdata.append("tipo_permiso", this.tipo_permiso);
    if (this.tipo_permiso == "Ausencia horas" || this.tipo_permiso == "Ausencia dias") {
      formdata.append("motivo_permiso", this.motivo_permiso);
      formdata.append("hora_inicia", this.hora_inicial);
      formdata.append("hora_fina", this.hora_final);
      formdata.append("evidencia_permiso", this.imagen);
    }

    console.log(formdata.get("evidencia_permiso"));
    this.valid_form = false;
    formdata.forEach((value, key) => {//fecha, vacaciones, true
      if (!value && !((formdata.get("tipo_permiso") != "Ausencia dias" || formdata.get("tipo_permiso") != "Ausencia horas") && (key === "motivo_permiso" || key === "evidencia_permiso" || key === "hora_inicia" || key === "hora_fina"))) {
        this.valid_form = true;
        console.log(`${key} está vacío`);
        return;
      }
    });

    this.valid_form_success = false;
    this.text_validation = null;
    this.permisoService.editPermiso(formdata, this.permiso_id).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.text_validation = resp.message_text;
        return;
      }
      this.valid_form_success = true;
    });

  }

  loadFile($event: any) {
    if ($event.target.files[0].type.indexOf("image") < 0) {
      this.text_validation = "Solamente pueden ser archivos de tipo imagen";
      return;
    }
    this.text_validation = ""
    this.imagen = $event.target.files[0];
    let reader = new FileReader();
    reader.readAsDataURL(this.imagen);
    reader.onload = () => this.imagen_prev = reader.result;
  }

  validarHora() {
    const [horas, minutos] = this.hora_inicial.split(':').map(Number);
    if (horas < 9 || horas > 18 || (horas === 18 && minutos > 0)) {
      // Si la hora está fuera del rango, puedes restablecerla o mostrar un mensaje
      // alert('Por favor, selecciona una hora entre las 9:00 y las 18:00.');
      this.text_validation = 'Por favor, selecciona una hora entre las 9:00 y las 18:00.';
      this.hora_inicial = '';  // Opcionalmente, restablece la hora
    }
  }

  getFechaHoraInicial(): string {
    if (this.fecha_inicial && this.hora_inicial) {
      const [hours, minutes] = this.hora_inicial.split(':').map(Number);
      const combinedDateTime = new Date(this.fecha_inicial);
      combinedDateTime.setHours(hours, minutes);
      return combinedDateTime + '';
    }
    return '';
  }   

  getFechaHoraFinal(): string {
    if (this.fecha_final && this.hora_final) {
      const [hours, minutes] = this.hora_final.split(':').map(Number);
      const combinedDateTime = new Date(this.fecha_final);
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
