import { Component, ViewChild } from '@angular/core';
import { PermisosService } from '../service/permisos.service';
import { ModalImagenComponent } from '../../../shared/modal-imagen/modal-imagen.component';

interface data {
  value: string;
}

@Component({
  selector: 'app-add-permisos',
  templateUrl: './add-permisos.component.html',
  styleUrls: ['./add-permisos.component.scss']
})
export class AddPermisosComponent {

  @ViewChild('modalImagen') modalImagen!: ModalImagenComponent;
  abrirModalImagen(imagen: string) {
    this.modalImagen.abrirModal(imagen);
  }

  public USER: any = localStorage.getItem("user");
  public user: any;
  public id_usuario: string = "";

  // public hora_inicial: string = "";
  // public hora_final: string = "";

  public fecha_inicial: string = "";
  public fecha_final: string = "";
  public tipo_permiso: string = "";
  public motivo_permiso: string = "";

  public fecha_regreso: string = "";

  public hora_inicial: string = "00:00";
  public hora_final: string = "00:00";
  // public evidencia_permiso: string = "";

  public estado_permiso: string = "";

  public imagen: any;

  valid_form: boolean = false;
  valid_form_success: boolean = false;
  text_validation: any = null;


  // public selectedValue !: string;

  public imagen_prev: any = "assets/img/user-06.jpg";

  constructor(
    public PermisoService: PermisosService,
  ) {


    let USER = localStorage.getItem("user");
    this.user = JSON.parse(USER ? USER : '');
    this.id_usuario = this.user.id;

    // console.log(this.id_usuario);

  }

  // ngOnInit(): void {
  //   //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
  //   //Add 'implements OnInit' to the class.
  //   this.PermisoService.listConfig().subscribe((resp: any) => {
  //     console.log(resp);
  //     this.roles = resp.roles;
  //     this.empresas = resp.empresas
  //   })
  // }

  save() {

    this.fecha_inicial = this.getFechaHoraInicial();
    this.fecha_final = this.tipo_permiso != "Ausencia horas" ? this.getFechaHoraFinal() : this.fecha_inicial;
    // console.log(this.hora_final);
    // console.log();

    this.estado_permiso = "1";

    let formdata = new FormData();
    formdata.append("id_usuario", this.id_usuario);

    formdata.append("tipo_permiso", this.tipo_permiso);

    formdata.append("motivo_permiso", this.motivo_permiso);
    formdata.append("evidencia_permiso", this.imagen);

    formdata.append("estado_rol_reporte", this.estado_permiso);

    formdata.append("fecha_inicia", this.fecha_inicial);
    formdata.append("fecha_fina", this.fecha_final);
    formdata.append("hora_inicia", this.hora_inicial);
    formdata.append("hora_fina", this.hora_final);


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
    this.PermisoService.storePermiso(formdata).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.text_validation = resp.message_text;
      }

      this.tipo_permiso = "";
      this.estado_permiso = "";
      this.motivo_permiso = "";
      this.fecha_inicial = "";
      this.fecha_final = "";
      this.hora_inicial = "";
      this.hora_final = "";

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

  disabled() {
    this.valid_form = false;
    this.valid_form_success = false;
    this.text_validation = null;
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
}
