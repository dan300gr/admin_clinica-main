import { Component } from '@angular/core';
import { IlustracionesService } from '../service/ilustraciones.service';
import { ActivatedRoute } from '@angular/router';


@Component({
  selector: 'app-edit-ilustraciones',
  templateUrl: './edit-ilustraciones.component.html',
  styleUrls: ['./edit-ilustraciones.component.scss']
})
export class EditIlustracionesComponent {
  valid_form: boolean = false;
  valid_form_success: boolean = false;
  text_validation: any = null;

  public foto: string = "";
  public name: string = "";
  public email: string = "";
  public id_usuario: string = "";

  public departamento: string = "";
  public puesto: string = "";
  public role: string = "";
  public empresa: string = "";

  public titulo: string = "";
  public especificaciones: string = "";
  public tipo_archivo: string = "";
  // public fecha_inicial: string = "";
  public fecha_final: string = "";


  ilustracion_id: any;
  constructor(
    public ilustracionService: IlustracionesService,
    public activedRoute: ActivatedRoute,

  ) {

  }
  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    this.activedRoute.params.subscribe((resp: any) => {
      // console.log(resp.id);
      this.ilustracion_id = resp.id;
    });

    this.showIlustracion();

  }

  showIlustracion() {
    this.ilustracionService.showGrafico(this.ilustracion_id).subscribe((resp: any) => {
      console.log(resp);

      // this.USER = resp.ilustracion.USER;
      // this.user = resp.ilustracion.user;
      // this.id_usuario = resp.ilustracion.id_usuario;
      // this.estado_reporte = resp.ilustracion.estado_reporte;

      this.foto = resp.reporte.fotouser;
      this.name = resp.reporte.nameuser;
      this.email = resp.reporte.email;
      this.id_usuario = resp.reporte.id_usuario;

      this.departamento = resp.reporte.departamento;
      this.puesto = resp.reporte.puesto;
      this.role = resp.reporte.role_name;
      this.empresa = resp.reporte.empresa;

      this.titulo = resp.reporte.nombre_disenio;
      this.especificaciones = resp.reporte.especificaciones;
      this.tipo_archivo = resp.reporte.tipo_archivo;
      // this.fecha_inicial = resp.reporte.fecha_inicial;
      this.fecha_final = resp.reporte.fecha_final.substring(0, 10);


    })
  }



  save() {

    let formdata = new FormData();
    // formdata.append("USER", this.USER);
    // formdata.append("user", this.user);
    // formdata.append("id_usuario", this.id_usuario);
    // formdata.append("estado_reporte", this.estado_reporte);
    formdata.append("titulo", this.titulo);
    formdata.append("especificaciones", this.especificaciones);
    formdata.append("tipo_archivo", this.tipo_archivo);
    // formdata.append("fecha_inicial", this.fecha_inicial);
    formdata.append("fecha_final", this.fecha_final);

    // console.log('los dis');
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
    this.ilustracionService.editGrafico(formdata, this.ilustracion_id).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.text_validation = resp.message_text;
        return;
      }
      this.valid_form_success = true;
    });

  }



  disabled() {
    this.valid_form = false;
    this.valid_form_success = false;
    this.text_validation = null;
  }

}
