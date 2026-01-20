import { Component } from '@angular/core';

import { MatTableDataSource } from '@angular/material/table';
import { UsuariosService } from '../service/usuarios.service';
import { debounceTime, map, Observable, startWith } from 'rxjs';
import { FormControl } from '@angular/forms';
import { DirectivosService } from '../service/directivos.service';
import { HasPermisoService } from 'src/app/shared/directives/has-permiso.service';

declare var $: any;
@Component({
  selector: 'app-list-directivos',
  templateUrl: './list-directivos.component.html',
  styleUrls: ['./list-directivos.component.scss']
})
export class ListDirectivosComponent {

  public area: string = "";
  public agregarArea: boolean = false;
  public nuevoArea: any;
  public areas: any = [];


  valid_form: boolean = false;
  valid_form_success: boolean = false;
  text_validation: any = null;

  public selectedValue !: string;
  public selectedUser: any;

  public id_usuario: string = "";
  control = new FormControl();
  filcountries!: Observable<{ id: number, name: string, app_paterno: string, app_materno: string }[]>;
  usuarios: any;
  usuariosarray: string[] = [];
  dataSourceU!: MatTableDataSource<any>;
  selectedId: any;



  constructor(
    public directivosService: DirectivosService,
    public hasPermiso: HasPermisoService,
  ) {

  }

  ngOnInit(): void {
    
    this.directivosService.listConfig().subscribe((resp: any) => {
      this.usuarios = resp.usuarios
      this.filcountries = this.control.valueChanges.pipe(
        debounceTime(500),
        startWith(''),
        map(val => this._filter(val))
      );

      // console.log(resp);
    })
    
    this.getTableData();

    this.directivosService.listDirectivos().subscribe((resp: any) => {
      console.log(resp);
      this.areas = new Set(resp.directivos.data.map((item: any) => item.area));
      console.log(this.areas);
    })

  }  
  ngAfterViewInit(): void {
    this.hasPermiso.renderPluggingsDataTables();
  }
  
  public _filter(val: string): { id: number, name: string, app_paterno: string, app_materno: string }[] {
    const formatval = val.toLowerCase();
    // console.log(this.usuarios);

    return this.usuarios.filter((usuario: any) => (usuario.name.toLowerCase().indexOf(formatval) === 0
      || usuario.app_paterno.toLowerCase().indexOf(formatval) === 0
      || usuario.app_materno.toLowerCase().indexOf(formatval) === 0));
  }

  save() {

    let formdata = new FormData();
    formdata.append("id_usuario", this.selectedId);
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
      return ;
    }

    this.valid_form_success = false;
    this.text_validation = null;
    this.directivosService.storeDirectivo(formdata).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.text_validation = resp.message_text;
      }
      this.valid_form_success = true;
      this.area = "";
      this.selectedId = "";
    });

  }


  disabled() {
    this.valid_form = false;
    this.valid_form_success = false;
    this.text_validation = null;
  }


  // ------------------------- TABLA DE Ver directivos
  public directivos_list: any = [];

  public pageSize = 10;
  public skip = 0;
  public limit: number = this.pageSize;
  public serialNumberArray: Array<number> = [];
  
  public bodega_generals: any = [];
  public directivo_selected: any;

  private getTableData(): void {

    this.directivosService.listDirectivos().subscribe((resp: any) => {
      this.directivos_list = resp.directivos.data;

      // console.log(resp.bodegas.data);
      // console.log();

      this.bodega_generals = resp.bodegas.data;
      this.getTableDataGeneral();

    })
  }

  getTableDataGeneral() {
    this.directivos_list = [];
    this.serialNumberArray = [];
    this.bodega_generals.map((res: any, index: number) => {

      const serialNumber = index + 1;
      if (index >= this.skip && serialNumber <= this.limit) {

        this.directivos_list.push(res);
        this.serialNumberArray.push(serialNumber);
      }
    });
  };

  selectDirectivo(directivo: any) {
    this.directivo_selected = directivo;
  }

  deleteDirectivo() {
    console.log(this.directivo_selected.id_directivo)
    this.directivosService.deleteDirectivo(this.directivo_selected.id_directivo).subscribe((resp: any) => {
      let INDEX = this.directivos_list.findIndex((item: any) => item.id_directivo == this.directivo_selected.id_directivo);
      if (INDEX != -1) {
        this.directivos_list.splice(INDEX, 1);
        $('#delete_directivo').hide();
        $("#delete_directivo").removeClass("show");
        $(".modal-backdrop").remove();
        $("body").removeClass();
        $("body").removeAttr("style");
      }
    });
  }



  onOptionSelected(event: any) {
    this.selectedId = event.option.value[0];
    this.selectedUser = this.usuarios.find((user: any) => user.id === this.selectedId) || null;
    // console.log(this.selectedUser);

  }
}
