import { Component } from '@angular/core';
import { ServehicularService } from '../service/servehicular.service';

import { FormControl } from '@angular/forms';
import { Observable } from 'rxjs';
import { map, startWith, debounceTime } from 'rxjs/operators';
import { MatTableDataSource } from '@angular/material/table';


interface data {
  value: string;
  nombre: string;
}

@Component({
  selector: 'app-add-servehicular',
  templateUrl: './add-servehicular.component.html',
  styleUrls: ['./add-servehicular.component.scss']
})
export class AddServehicularComponent {
  text_validation_success: any = null;
  text_validation: any = null;

  public USER: any = localStorage.getItem("user");
  public user: any;
  public id_usuario: string = "";
  public estado_reporte: string = "1";

  // public tipo_comunicado: string = "";
  public fecha_inicial: string = "";
  public fecha_final: string = "";

  //
  public tipo_vehiculo: string = "";
  public tipo_motor: string = "";
  public rendimiento: string = "";
  public marca: string = "";
  public modelo: string = "";
  public anio: string = "";
  public kilometraje_total: string = "";
  public kilometraje_llantas: string = "";
  public kilometraje_servicio: string = "";


  // tipo_comunicado_select: data[] = [
  //   { value: '1', nombre: 'Correo, checador' },
  //   { value: '2', nombre: 'Solo correo' },
  //   { value: '3', nombre: 'Solo checador' },
  // ];

  constructor(
    public VehicularService: ServehicularService,
  ) {

  }

  //usuario
  control = new FormControl();
  filcountries!: Observable<{ id: number, name: string, app_paterno: string, app_materno: string }[]>;
  public usuarios: any = [];
  dataSource!: MatTableDataSource<any>;
  public selectedUser: any;
  public usuariosarray: string[] = [];


  onOptionSelected(event: any) {
    const selectedId = event.option.value;
    this.selectedUser = this.usuarios.find((user: any) => user.id === selectedId) || null;
    // console.log(this.selectedUser);
  }

  ngOnInit(): void {
    this.VehicularService.listConfig().subscribe((resp: any) => {
      console.log(resp);

      this.usuarios = resp.usuarios.data;
      this.dataSource = new MatTableDataSource<any>(this.usuarios);

      this.usuarios.forEach((item: any) => {
        this.usuariosarray.push(item.id + ' ' + item.name + ' ' + item.app_paterno + ' ' + item.app_materno);
      });
    })
    // console.log(this.usuariosarray);

    this.filcountries = this.control.valueChanges.pipe(
      debounceTime(500),
      startWith(''),
      map(val => this._filter(val))
    );

  }

  //fin usuario

  private _filter(val: string): { id: number, name: string, app_paterno: string, app_materno: string }[] {
    // console.log(this.filcountries);
    const formatval = val.toLowerCase();
    return this.usuarios.filter((usuario: any) => (usuario.name.toLowerCase().indexOf(formatval) === 0
      || usuario.app_paterno.toLowerCase().indexOf(formatval) === 0
      || usuario.app_materno.toLowerCase().indexOf(formatval) === 0));
  }


  save() {

    this.text_validation = false;
    if (!this.id_usuario  || !this.tipo_vehiculo || !this.tipo_motor || !this.rendimiento || !this.marca || !this.modelo || !this.anio || !this.kilometraje_total) {
      this.text_validation = " Debes tener todos los datos completados";
      return;
    }

    let formdata = new FormData();
    formdata.append("tipo_vehiculo", this.tipo_vehiculo);
    formdata.append("tipo_motor", this.tipo_motor);
    formdata.append("rendimiento", this.rendimiento);
    formdata.append("marca", this.marca);
    formdata.append("modelo", this.modelo);
    formdata.append("anio", this.anio);
    formdata.append("kilometraje_total", this.kilometraje_total);
    formdata.append("kilometraje_servicio", this.kilometraje_servicio);
    formdata.append("kilometraje_llantas", this.kilometraje_llantas);

    formdata.append("id_usuario", this.id_usuario);


    this.text_validation = null;
    this.VehicularService.storeVehicular(formdata).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.text_validation = resp.message_text;
      }
      this.text_validation_success = "Se guardó con exito el vehículo!";

      this.tipo_vehiculo = "";
      this.tipo_motor = "";
      this.rendimiento = "";
      this.marca = "";
      this.modelo = "";
      this.anio = "";
      this.kilometraje_total = "";
      this.kilometraje_servicio = "";
      this.kilometraje_llantas = "";
      this.id_usuario = "";

    });
    // console.log(this.fecha_inicial);
  }

  disabled() {
    this.text_validation_success = null;
    this.text_validation = null;
  }
}
