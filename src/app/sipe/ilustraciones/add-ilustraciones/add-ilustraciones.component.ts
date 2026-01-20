import { Component } from '@angular/core';
import { IlustracionesService } from '../service/ilustraciones.service';

@Component({
  selector: 'app-add-ilustraciones',
  templateUrl: './add-ilustraciones.component.html',
  styleUrls: ['./add-ilustraciones.component.scss']
})
export class AddIlustracionesComponent {

  text_validation_success: any = null;
  text_validation: any = null;

  public USER: any = localStorage.getItem("user");
  public user: any;
  public id_usuario: string = "";
  public estado_reporte: string = "1";


  public titulo: string = "";
  public especificaciones: string = "";
  public tipo_archivo: string = "";
  public fecha_inicial: string = "";
  public fecha_final: string = "";

  constructor(
    public IlustracionService: IlustracionesService,
  ) {
    let date = new Date()
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Los meses comienzan en 0
    const day = String(date.getDate() + 1).padStart(2, '0');
    let year = date.getFullYear()

   

    this.fecha_inicial = `${year}-${month}-${day}`;
    // Formato 'YYYY-MM-DD'
    let USER = localStorage.getItem("user");
    this.user = JSON.parse(USER ? USER : '');
    this.id_usuario = this.user.id;
    // console.log(this.fecha_inicial);

  }

  save() {

    this.text_validation = false;
    if (!this.titulo || !this.especificaciones || !this.tipo_archivo || !this.fecha_final) {
      this.text_validation = " Debes tener todos los datos completados";
      return;
    }

    let formdata = new FormData();
    formdata.append("nombre_disenio", this.titulo);
    formdata.append("especificaciones", this.especificaciones);
    formdata.append("tipo_archivo", this.tipo_archivo);
    formdata.append("fecha_inicial", this.fecha_inicial);
    formdata.append("fecha_final", this.fecha_final);
    formdata.append("tipo_rol_reporte", "grafico");
    formdata.append("estado_rol_reporte", this.estado_reporte);
    formdata.append("id_usuario", this.id_usuario);


    this.text_validation = null;
    this.IlustracionService.storeGrafico(formdata).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.text_validation = resp.message_text;
      }
      this.text_validation_success = "Se Guardo con exitó la solicitud!";

      this.titulo = "";
      this.especificaciones = "";
      this.tipo_archivo = "";
    });
    // console.log(this.fecha_inicial);
  }

  disabled() {
    this.text_validation_success = null;
    this.text_validation = null;
  }

}
