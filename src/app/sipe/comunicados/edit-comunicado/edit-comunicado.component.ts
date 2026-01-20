import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ComunicadosService } from '../service/comunicados.service';

interface data {
  value: string;
  nombre: string;
}

@Component({
  selector: 'app-edit-comunicado',
  templateUrl: './edit-comunicado.component.html',
  styleUrls: ['./edit-comunicado.component.scss']
})
export class EditComunicadoComponent {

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

  comunicado_id: any;

  tipo_comunicado_select: data[] = [
    { value: '1', nombre: 'Correo, checador' },
    { value: '2', nombre: 'Solo correo' },
    { value: '3', nombre: 'Solo checador' },
  ];

  constructor(
    public comunicadosService: ComunicadosService,
    public activedRoute: ActivatedRoute,
  ) {
    let USER = localStorage.getItem("user");
    this.user = JSON.parse(USER ? USER : '');
    this.id_usuario = this.user.id;
  }

  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    this.activedRoute.params.subscribe((resp: any) => {
      // console.log(resp.id);
      this.comunicado_id = resp.id;
    });
    this.showComunicado();
  }

  showComunicado() {
    this.comunicadosService.showComunicados(this.comunicado_id).subscribe((resp: any) => {
      console.log(resp);

      this.fecha_inicial = new Date(resp.reporte.fecha_inicial).toISOString();
      this.fecha_final = new Date(resp.reporte.fecha_final).toISOString();
      this.tipo_comunicado = resp.reporte.tipo_comunicado;
      this.imagen_prev = resp.reporte.comunicado;
      this.imagen = resp.reporte.comunicado;
      // console.log(resp.usuario.fecha_ingreso, this.fecha_nacimiento,this.fecha_ingreso);
    })
  }

  save() {

    this.text_validation = false;
    if (!this.tipo_comunicado || !this.imagen || !this.fecha_inicial || !this.fecha_final) {
      this.text_validation = " Debes tener todos los datos completados";
      return;
    }
    // console.log(this.id_usuario);
    let formdata = new FormData();
    formdata.append("tipo_comunicado", this.tipo_comunicado);
    formdata.append("fecha_inicial", this.fecha_inicial);
    formdata.append("fecha_final", this.fecha_final);
    formdata.append("tipo_rol_reporte", "comunicados");
    formdata.append("estado_rol_reporte", this.estado_reporte);
    formdata.append("id_usuario", this.id_usuario);
    if (this.imagen) {
      formdata.append("archivo", this.imagen);
    }

    this.text_validation = null;
    this.comunicadosService.editComunicados(formdata, this.comunicado_id).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.text_validation = resp.message_text;
      }
      this.text_validation_success = "Se Editó con exitó el comunicado!";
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
