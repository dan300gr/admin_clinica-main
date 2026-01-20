import { Component, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { IlustracionesService } from '../service/ilustraciones.service';
import { EstadoreporteService } from '../../service/estadoreporte.service';
import { HasPermisoService } from 'src/app/shared/directives/has-permiso.service';


/**
 * ver si el usuario está en directivos, y si sí entonces saco su área y podrá ver todos los
 * registros de todos los demás usuarios con esa misma área
 */


declare var $: any;

interface data {
  value: string;
  nombre: string;
}

@Component({
  selector: 'app-list-ilustraciones',
  templateUrl: './list-ilustraciones.component.html',
  styleUrls: ['./list-ilustraciones.component.scss']
})
export class ListIlustracionesComponent {
  @ViewChild('closebutton') closebutton: any;

  public es_directivo = false;
  // agregar bandera que filtre de 'mis reportes' o 'reportes de area'
  public list_propios: boolean = false;

  public reporteList: any = [];
  dataSource!: MatTableDataSource<any>;

  // public showFilter = false;
  // public searchDataValue = '';
  // public lastIndex = 0;
  // public pageSize = 7;
  // public totalData = 0;
  // public skip = 0;
  // public limit: number = this.pageSize;
  // public pageIndex = 0;
  // public serialNumberArray: Array<number> = [];
  // public currentPage = 1;
  // public pageNumberArray: Array<number> = [];
  // public pageSelection: Array<any> = [];
  // public totalPages = 0;

  public reporte_generals: any = [];
  public usuario_selected: any;

  public ilustracion_selected: any; //modal
  public opciones_selected: any;

  text_validation_success: any = null;
  text_validation: any = null;

  public Estado_reporte: any;

  public liga: string = '';
  public observaciones: string = '';

  public tipo_estado: string = "";
  public tipo_estado_select: data[] = [
    // { value: '1', nombre: 'Pendiente' },
    { value: 'Procesando', nombre: 'Procesar' },
    { value: 'Finalizado', nombre: 'Finalizar' },
    { value: 'Informe', nombre: 'Informar' },
    { value: 'Reportado', nombre: 'Reportar' },

  ];

  public user: any;

  constructor(
    public IlustrcionServices: IlustracionesService,
    public EstadoReportesServices: EstadoreporteService,
    public hasPermiso: HasPermisoService,

  ) {

  }


  ngOnInit() {

    // this.user = this.IlustrcionServices.authservice.user;
    // this.getTableData();

  }
  ngAfterViewInit(): void {
    this.hasPermiso.renderPluggingsDataTables();
  }

  // private getTableData(): void {
  //   this.reporteList = [];
  //   this.serialNumberArray = [];

  //   this.IlustrcionServices.listGraficoCommon(this.user.id).subscribe((resp: any) => {

  //     console.log(resp);
  //     console.log(this.user);

  //     this.es_directivo = resp.directivo;
  //     this.totalData = resp.reporte.data.length;
  //     this.reporte_generals = resp.reporte.data;
  //     this.getTableDataGeneral();

  //     this.dataSource = new MatTableDataSource<any>(this.reporteList);
  //     this.calculateTotalPages(this.totalData, this.pageSize);
  //   })

  // }

  // getTableDataGeneral() {
  //   this.reporteList = [];
  //   this.serialNumberArray = [];
  //   this.reporte_generals.map((res: any, index: number) => {
  //     const serialNumber = index + 1;
  //     if (index >= this.skip && serialNumber <= this.limit) {

  //       this.reporteList.push(res);
  //       this.serialNumberArray.push(serialNumber);
  //     }
  //   });
  // };

  selectUsuario(usuario: any) {
    this.usuario_selected = usuario;
  }

  selectopciones(ilustracion: any) {    
    this.opciones_selected = ilustracion;
    // console.log(this.opciones_selected.id_reporte_grafico);
  }

  // deleteIlustraciones() {
  //   this.IlustrcionServices.deleteGrafico(this.opciones_selected.id_reporte_grafico).subscribe((resp: any) => {
  //     console.log(resp);
  //     let INDEX = this.reporteList.findIndex((item: any) => item.id_reporte_grafico == this.opciones_selected.id_reporte_grafico);
  //     if (INDEX != -1) {
  //       this.reporteList.splice(INDEX, 1);
  //       $('#delete_patient').hide();
  //       $("#delete_patient").removeClass("show");
  //       $(".modal-backdrop").remove();
  //       $("body").removeClass();
  //       $("body").removeAttr("style");

  //       this.opciones_selected = null;
  //     }
  //   });
  // }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  // public searchData(value: any): void {
  //   this.dataSource.filter = value.trim().toLowerCase();
  //   this.reporteList = this.dataSource.filteredData;
  // }

  // public sortData(sort: any) {
  //   const data = this.reporteList.slice();

  //   if (!sort.active || sort.direction === '') {
  //     this.reporteList = data;
  //   } else {
  //     this.reporteList = data.sort((a: any, b: any) => {
  //       // eslint-disable-next-line @typescript-eslint/no-explicit-any
  //       const aValue = (a as any)[sort.active];
  //       // eslint-disable-next-line @typescript-eslint/no-explicit-any
  //       const bValue = (b as any)[sort.active];
  //       return (aValue < bValue ? -1 : 1) * (sort.direction === 'asc' ? 1 : -1);
  //     });
  //   }
  // }

  // public getMoreData(event: string): void {
  //   if (event == 'next') {
  //     this.currentPage++;
  //     this.pageIndex = this.currentPage - 1;
  //     this.limit += this.pageSize;
  //     this.skip = this.pageSize * this.pageIndex;
  //     this.getTableDataGeneral();
  //   } else if (event == 'previous') {
  //     this.currentPage--;
  //     this.pageIndex = this.currentPage - 1;
  //     this.limit -= this.pageSize;
  //     this.skip = this.pageSize * this.pageIndex;
  //     this.getTableDataGeneral();
  //   }
  // }

  // public moveToPage(pageNumber: number): void {
  //   this.currentPage = pageNumber;
  //   this.skip = this.pageSelection[pageNumber - 1].skip;
  //   this.limit = this.pageSelection[pageNumber - 1].limit;
  //   if (pageNumber > this.currentPage) {
  //     this.pageIndex = pageNumber - 1;
  //   } else if (pageNumber < this.currentPage) {
  //     this.pageIndex = pageNumber + 1;
  //   }
  //   this.getTableDataGeneral();
  // }

  // public PageSize(): void {
  //   this.pageSelection = [];
  //   this.limit = this.pageSize;
  //   this.skip = 0;
  //   this.currentPage = 1;
  //   this.searchDataValue = '';
  //   this.getTableDataGeneral();
  // }

  // private calculateTotalPages(totalData: number, pageSize: number): void {
  //   this.pageNumberArray = [];
  //   this.totalPages = totalData / pageSize;
  //   if (this.totalPages % 1 != 0) {
  //     this.totalPages = Math.trunc(this.totalPages + 1);
  //   }
  //   /* eslint no-var: off */
  //   for (var i = 1; i <= this.totalPages; i++) {
  //     const limit = pageSize * i;
  //     const skip = limit - pageSize;
  //     this.pageNumberArray.push(i);
  //     this.pageSelection.push({ skip: skip, limit: limit });
  //   }
  // }

  // Roles, Permisos y estado 

  // isPermision(permission: string) {
  //   return (this.user.roles.includes('Super-Admin')) || (this.user.permissions.includes(permission)) ? true : false;
  // }
  // if (this.user.roles.includes('Super-Admin')) return true;
  // if (this.user.permissions.includes(permission)) return true;


  getEstadoTexto(data: any): { style: string, nombre: string } {

    // console.log(data);

    if (data.estado_reporte.length === 0) {
      return {
        style: 'status-orange', nombre: 'Pendiente'
      };
    }
    // Procesando
    // Finalizado
    // Informe
    // Reportado
    switch (data.estado_reporte[data.estado_reporte.length - 1].estado_reporte) {
      case 'Procesando':
        return {
          style: 'status-blue', nombre: 'Procesando'
        };
      case 'Finalizado':
        return {
          style: 'status-green', nombre: 'Finalizado'
        };
      case 'Informe':
        return {
          style: 'status-purple', nombre: 'Informe'
        };
      case 'Reportado':
        return {
          style: 'status-red', nombre: 'Reportado'
        };
      default:
        return {
          style: 'status-blue', nombre: 'Desconocido'
        };
    }

  }

  notificarUsuario(reporte: any) {
    if (!this.observaciones) {
      this.text_validation = 'Te falta insertar observaciones';
      return;
    }

    let data = {
      id_usuario: this.user.id,
      id_rol_reporte: reporte.id_rol_reporte,
      estado_reporte: 'Informe',
      observaciones: this.observaciones ? this.observaciones : null,
    };

    // console.log(data);

    this.text_validation_success = false;
    this.text_validation = null;
    this.EstadoReportesServices.storeEstado(data).subscribe((resp: any) => {
      console.log(resp);

      if (resp.message == 403) {
        this.text_validation = resp.message_text;
      } else {
        this.text_validation_success = "Se notificó tu observación";

        this.tipo_estado = "";
        this.observaciones = "";
      }
    })

  }

  notificar(reporte: any) {


    if (!this.tipo_estado) {
      this.text_validation = 'Te falta seleccionar un cambio';
      return;
    }

    if (this.tipo_estado === 'Informe' && !this.observaciones) {
      this.text_validation = 'Te falta insertar observaciones';
      return;
    }

    if (this.tipo_estado === 'Finalizado' && !this.observaciones) {
      this.text_validation = 'Te falta insertar liga';
      return;
    }

    let data = {
      id_usuario: this.user.id,
      id_rol_reporte: reporte.id_rol_reporte,
      primer_estado: reporte.primer_estado,
      estado_reporte: this.tipo_estado,
      observaciones: this.observaciones ? this.observaciones : null,
    };

    // console.log(data);

    this.text_validation_success = false;
    this.text_validation = null;
    this.EstadoReportesServices.storeEstado(data).subscribe((resp: any) => {
      console.log(resp);

      if (resp.message == 403) {
        this.text_validation = resp.message_text;
      } else {
        this.text_validation_success = "Se guardaron tus cambios";

        this.tipo_estado = "";
        this.observaciones = "";
      }
    })

  }

  // modal
  selectsolicitud(ilustracion: any) {
    this.ilustracion_selected = ilustracion;

    this.tipo_estado = "";
    this.observaciones = "";
    this.text_validation_success = false;
    this.text_validation = null;

    if (ilustracion.estado_reporte.length != 0) {
      this.tipo_estado_select = this.tipo_estado_select.filter(
        item => item.value !== 'Procesando'
      );
    }
  }

  disabled() {
    this.text_validation_success = null;
    this.text_validation = null;
  }

  save() {
    this.ilustracion_selected = null;
    this.closebutton.nativeElement.click();
  }


   











}
