import { Component, ViewChild } from '@angular/core';
import { MantenimientoService } from '../service/mantenimiento.service';
import { ModalImagenComponent } from '../../../shared/modal-imagen/modal-imagen.component';

interface data {
  value: string;
}

@Component({
  selector: 'app-add-mantenimiento',
  templateUrl: './add-mantenimiento.component.html',
  styleUrls: ['./add-mantenimiento.component.scss']
})
export class AddMantenimientoComponent {

  @ViewChild('modalImagen') modalImagen!: ModalImagenComponent;
    abrirModalImagen(imagen: string) {
      this.modalImagen.abrirModal(imagen);
    }

  public USER: any = localStorage.getItem("user");
  public user: any;
  public id_usuario: string = "";
  public estado_reporte: string = "1";
  public fecha_inicial: string = "";
  public hora_inicial: string = "";

  public tipo_rol_reporte: string = "sistemas";

  public imagen: any;
  public imagen_prev: any = "assets/img/user-06.jpg";

  valid_form: boolean = false;
  valid_form_success: boolean = false;
  text_validation: any = null;

  public motivo_tiket: string = "";
  public descripcion_tiket: string = "";



  constructor(
    public MantenimientoService: MantenimientoService,
  ) {
    let date = new Date()
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Los meses comienzan en 0
    const day = String(date.getDate() + 1).padStart(2, '0');
    let year = date.getFullYear()

    // Formatear hora
    const hours = String(date.getHours()).padStart(2, '0');    // Hora en formato de 2 dígitos
    const minutes = String(date.getMinutes()).padStart(2, '0'); // Minutos en formato de 2 dígitos
    const seconds = String(date.getSeconds()).padStart(2, '0'); // Segundos en formato de 2 dígitos

    // Combinar fecha y hora
    this.fecha_inicial = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    this.hora_inicial = `${hours}:${minutes}:${seconds}`

    // this.fecha_inicial = `${year}-${month}-${day}`;
    // Formato 'YYYY-MM-DD'
    let USER = localStorage.getItem("user");
    this.user = JSON.parse(USER ? USER : '');
    this.id_usuario = this.user.id;
    // console.log(this.fecha_inicial);
  }


  save() {
    // console.log(this.tipo_contratacion, this.selectedValue, this.id_empresa, this.estado_civil);

    this.valid_form = false;
    if (!this.motivo_tiket || !this.descripcion_tiket || !this.estado_reporte || !this.imagen) {
      this.valid_form = true;
      return;
    }

    let formdata = new FormData();
    formdata.append("motivo_sistemas", this.motivo_tiket);
    formdata.append("descripcion_tiket", this.descripcion_tiket);
    formdata.append("estado_rol_reporte", this.estado_reporte);
    formdata.append("id_usuario", this.id_usuario);
    formdata.append("tipo_rol_reporte", this.tipo_rol_reporte);

    formdata.append("fecha_inicial", this.fecha_inicial);
    formdata.append("hora_inicial", this.hora_inicial);


    formdata.append("evidencia_sistemas", this.imagen);

    this.valid_form_success = false;
    this.text_validation = null;
    this.MantenimientoService.storeMantenimiento(formdata).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.text_validation = resp.message_text;
      }
      this.valid_form_success = true;

      this.imagen = null;
      this.imagen_prev = null;

      this.motivo_tiket = "";
      this.descripcion_tiket = "";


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
}
