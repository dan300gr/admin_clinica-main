import { Component } from '@angular/core';


import { MatTableDataSource } from '@angular/material/table';
import { UsuariosService } from '../service/usuarios.service';
import { debounceTime, map, Observable, startWith } from 'rxjs';
import { FormControl } from '@angular/forms';
import { DirectivosService } from '../service/directivos.service';
import { ActivatedRoute } from '@angular/router';

declare var $: any;
@Component({
  selector: 'app-edit-directivos',
  templateUrl: './edit-directivos.component.html',
  styleUrls: ['./edit-directivos.component.scss']
})
export class EditDirectivosComponent {

  public foto: string = "";
  public name: string = "";
  public email: string = "";
  public id_usuario: string = "";

  public departamento: string = "";
  public puesto: string = "";
  public role: string = "";
  public empresa: string = "";

  public area: string = "";
  public agregarArea: boolean = false;
  public nuevoArea: any;
  public areas: any = [];

  valid_form: boolean = false;
  valid_form_success: boolean = false;
  text_validation: any = null;
  directivo_id: any;

  constructor(
    public directivosService: DirectivosService,
    public activedRoute: ActivatedRoute,

  ) {

  }

  ngOnInit(): void {
    this.activedRoute.params.subscribe((resp: any) => {
      // console.log(resp.id);
      this.directivo_id = resp.id;
    });

    this.showUsuario();

    this.directivosService.listDirectivos().subscribe((resp: any) => {
      console.log(resp);
      this.areas = new Set(resp.directivos.data.map((item: any) => item.area));

      console.log(this.areas);
    })

  }

  showUsuario() {
    this.directivosService.showDirectivo(this.directivo_id).subscribe((resp: any) => {
      console.log(resp);
      // this.fecha_ingreso = new Date(resp.usuario.fecha_ingreso).toISOString();
      this.area = resp.directivo.area;

      this.foto = resp.directivo.foto;
      this.name = `${resp.directivo.name} ${resp.directivo.app_paterno} ${resp.directivo.app_materno}`.trim();
      this.email = resp.directivo.email;
      this.id_usuario = resp.directivo.id_usuario;

      this.departamento = resp.directivo.users.departamento;
      this.puesto = resp.directivo.users.puesto;
      this.role = resp.directivo.role_name;
      this.empresa = resp.directivo.empresa;
    })
  }

  save() {

    let formdata = new FormData();
    formdata.append("area", this.area);

    this.valid_form = false;
    formdata.forEach((value, key) => {
      if (!value) {
        this.valid_form = true;
        console.log(`${key} está vacío`);
        return;
      }
    });
    if (this.valid_form) {
      return;
    }

    this.valid_form_success = false;
    this.text_validation = null;
    this.directivosService.editDirectivo(formdata, this.directivo_id).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.text_validation = resp.message_text;
      }
      this.valid_form_success = true;
      this.area = "";
    });

  }

  disabled() {
    this.valid_form = false;
    this.valid_form_success = false;
    this.text_validation = null;
  }

}
