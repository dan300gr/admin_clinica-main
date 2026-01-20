import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ServehicularService } from '../service/servehicular.service';

@Component({
  selector: 'app-edit-servehicular',
  templateUrl: './edit-servehicular.component.html',
  styleUrls: ['./edit-servehicular.component.scss']
})
export class EditServehicularComponent {


  public foto: string = "";
  public name: string = "";
  public email: string = "";
  public id_usuario: string = "";

  public departamento: string = "";
  public puesto: string = "";
  public role: string = "";
  public empresa: string = "";

  valid_form: boolean = false;


  public tipo_vehiculo: string = "";
  public tipo_motor: string = "";
  public rendimiento: string = "";
  public marca: string = "";
  public modelo: string = "";
  public anio: string = "";
  public kilometraje_total: string = "";
  public kilometraje_llantas: string = "";
  public kilometraje_servicio: string = "";


  text_validation_success: any = null;
  text_validation: any = null;

  vehicular_id: any;

  constructor(
    public vehicularService: ServehicularService,
    public activedRoute: ActivatedRoute,

  ) {

  }

  ngOnInit(): void {
    this.activedRoute.params.subscribe((resp: any) => {
      // console.log(resp.id);
      this.vehicular_id = resp.id;
    });

    this.showVehicular();

  }

  showVehicular() {
    this.vehicularService.showVehicular(this.vehicular_id).subscribe((resp: any) => {
      console.log(resp);
      this.anio = new Date(resp.reporte.anio).toISOString();
      this.tipo_vehiculo = resp.reporte.tipo_vehiculo;
      this.tipo_motor = resp.reporte.tipo_motor;
      this.rendimiento = resp.reporte.rendimiento;
      this.marca = resp.reporte.marca;
      this.modelo = resp.reporte.modelo;
      this.kilometraje_total = resp.reporte.kilometraje_total;
      this.kilometraje_llantas = resp.reporte.kilometraje_llantas;
      this.kilometraje_servicio = resp.reporte.kilometraje_servicio;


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
    formdata.append("anio", this.anio);
    formdata.append("tipo_vehiculo", this.tipo_vehiculo);
    formdata.append("tipo_motor", this.tipo_motor);
    formdata.append("rendimiento", this.rendimiento);
    formdata.append("marca", this.marca);
    formdata.append("modelo", this.modelo);
    formdata.append("kilometraje_total", this.kilometraje_total);
    formdata.append("kilometraje_llantas", this.kilometraje_llantas);
    formdata.append("kilometraje_servicio", this.kilometraje_servicio);

    // console.log('los dis');
    this.valid_form = false;

    formdata.forEach((value, key) => {
      if (!value) {
        this.valid_form = true;
        console.log(`${key} está vacío`);
        return;
      }
    });


    // console.log(formdata);

    this.text_validation_success = false;
    this.text_validation = null;


    this.vehicularService.editVehicular(formdata, this.vehicular_id).subscribe((resp: any) => {
      console.log(resp);
      // if (resp.message == 403) {
      //   this.text_validation = resp.message_text;
      //   return;
      // }
      // this.text_validation_success= true;
    });



  }


  disabled() {
    this.text_validation_success = null;
    this.text_validation = null;
  }


}
