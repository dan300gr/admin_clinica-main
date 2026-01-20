import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MantenimientoService } from '../service/mantenimiento.service';

@Component({
  selector: 'app-edit-mantenimiento',
  templateUrl: './edit-mantenimiento.component.html',
  styleUrls: ['./edit-mantenimiento.component.scss']
})
export class EditMantenimientoComponent {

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

  public imagen_prev: any = "assets/img/user-06.jpg";

  public imagen: any;
  public motivo_tiket: string = "";
  public descripcion_tiket: string = "";



  mantenimiento_id: any;
  constructor(
    public mantenimientosService: MantenimientoService,
    public activedRoute: ActivatedRoute,

  ) {

  }
  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    this.activedRoute.params.subscribe((resp: any) => {
      // console.log(resp.id);
      this.mantenimiento_id = resp.id;
    });

    this.showIlustracion();

  }

  showIlustracion() {
    this.mantenimientosService.showMantenimiento(this.mantenimiento_id).subscribe((resp: any) => {
      console.log(resp);


      this.imagen_prev = resp.reporte.evidencia;
      this.motivo_tiket = resp.reporte.motivo_sistemas;
      this.descripcion_tiket = resp.reporte.observaciones;

      this.foto = resp.reporte.fotouser;
      this.name = resp.reporte.nameuser;
      this.email = resp.reporte.email;
      this.id_usuario = resp.reporte.id_usuario;

      this.departamento = resp.reporte.departamento;
      this.puesto = resp.reporte.puesto;
      this.role = resp.reporte.role_name;
      this.empresa = resp.reporte.empresa;


    })
  }



  save() {

    let formdata = new FormData();
    formdata.append("imagen", this.imagen);
    formdata.append("motivo_tiket", this.motivo_tiket);
    formdata.append("descripcion_tiket", this.descripcion_tiket);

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
    this.mantenimientosService.editMantenimiento(formdata, this.mantenimiento_id).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.text_validation = resp.message_text;
        return;
      }
      this.valid_form_success = true;
      this.imagen_prev = null;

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
