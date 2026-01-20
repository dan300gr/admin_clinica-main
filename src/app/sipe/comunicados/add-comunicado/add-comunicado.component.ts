import { Component, ViewChild } from '@angular/core';
import { ComunicadosService } from '../service/comunicados.service';
import { ModalImagenComponent } from '../../../shared/modal-imagen/modal-imagen.component';

interface data {
  value: string;
  nombre: string;
}
@Component({
  selector: 'app-add-comunicado',
  templateUrl: './add-comunicado.component.html',
  styleUrls: ['./add-comunicado.component.scss']
})
export class AddComunicadoComponent {

  @ViewChild('modalImagen') modalImagen!: ModalImagenComponent;

  abrirModalImagen(imagen: string) {
    this.modalImagen.abrirModal(imagen);
  }

  text_validation_success: any = null;
  text_validation: any = null;

  public USER: any = localStorage.getItem("user");
  public user: any;
  public id_usuario: string = "";
  public estado_reporte: string = "1";

  public tipo_comunicado: string = "";
  public fecha_inicial: string = "";
  public fecha_final: string = "";
  public imagen: any;
  public imagen_prev: any = "assets/img/user-06.jpg";

  tipo_comunicado_select: data[] = [
    { value: '1', nombre: 'Correo, checador' },
    { value: '2', nombre: 'Solo correo' },
    { value: '3', nombre: 'Solo checador' },
  ];

  constructor(
    public ComunicadosService: ComunicadosService,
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
    // console.log(this.id_usuario);

  }

  save() {

    this.text_validation = false;
    if (!this.tipo_comunicado || !this.imagen || !this.fecha_inicial || !this.fecha_final) {
      this.text_validation = " Debes tener todos los datos completados";
      return;
    }

    let formdata = new FormData();
    formdata.append("tipo_comunicado", this.tipo_comunicado);
    formdata.append("archivo", this.imagen);
    formdata.append("fecha_inicial", this.fecha_inicial);
    formdata.append("fecha_final", this.fecha_final);
    formdata.append("tipo_rol_reporte", "comunicados");
    formdata.append("estado_rol_reporte", this.estado_reporte);
    formdata.append("id_usuario", this.id_usuario);


    this.text_validation = null;
    this.ComunicadosService.storeComunicados(formdata).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.text_validation = resp.message_text;
      }
      this.text_validation_success = "Se Guardo con exitó el comunciado!";

      this.tipo_comunicado = "";
      this.fecha_inicial = "";
      this.fecha_final = "";
      this.imagen = null;
      this.imagen_prev = null;
    });
    // console.log(this.fecha_inicial);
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
    this.text_validation_success = null;
    this.text_validation = null;
  }

}
