import { Component } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { ServehicularService } from '../service/servehicular.service';
import { HasPermisoService } from 'src/app/shared/directives/has-permiso.service';

// importaciones para la tabla
import { Table } from 'primeng/table';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

declare var $: any;

@Component({
  selector: 'app-list-servehicular',
  templateUrl: './list-servehicular.component.html',
  styleUrls: ['./list-servehicular.component.scss']
})
export class ListServehicularComponent {

  //  ****** Data ForceGX para exportación*******
  exportPDF(dt: Table) {
    const data = dt.filteredValue || this.showdatetable; // usa lo filtrado o todos
    const doc = new jsPDF();
    autoTable(doc, {
      head: [['Titulo', 'Responsable', 'Fecha limite', 'Estado']],
      body: data.map((c: any) => [c.nombre_disenio, c.nameuser, c.fecha_final]),
    });
    doc.save('tabla.pdf');
  }
  // Excel
  exportExcel(dt: Table) {
    const data = dt.filteredValue || this.showdatetable; // usa lo filtrado o todos
    if (!data.length) return;

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Datos');
    const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(blob, 'tabla.xlsx');
  }
  exportCSV(dt: Table) {
    const data = dt.filteredValue || this.showdatetable; // usa lo filtrado o todos

    // Encabezados
    const headers = Object.keys(data[0]);
    const csvRows = [];
    csvRows.push(headers.join(',')); // "name,email"

    // Filas
    for (const row of data) {
      const values = headers.map(h => `"${row[h]}"`); // cada campo entre comillas
      csvRows.push(values.join(','));
    }

    // Crear archivo CSV
    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, 'tabla.csv');
  }
  //  ****** Data ForceGX *******



  public vehiculosList: any = [];
  //Variable directivo
  // public es_directivo = false;
  // agregar bandera que filtre de 'mis reportes' o 'reportes de area'
  public list_propios: boolean = false;
  // variables tabla con ForceGx
  datatable: any;
  public reporteList: any = [];
  dataSource!: MatTableDataSource<any>;
  public pageSize = 10;
  public showFilter = false;
  public rows = 0;
  // variables para guardar datos
  public reporte_generals: any = [];
  public reportes_all: any = [];
  public showdatetable: any = [];
  // abrie modales 
  public opciones_selected: any;
  public ilustracion_selected: any; //modal
  public usuario_selected: any;
  // mensajes del servicio de la api 
  text_validation_success: any = null;
  text_validation: any = null;
  showtableid: any = 1;

  valid: any = '';
  valid_success: any = null;

  public vehiculos_generals: any = [];
  public vehiculo_selected: any;

  public user: any;

  constructor(
    public VehicularServices: ServehicularService,
    public hasPermiso: HasPermisoService,
  ) {

  }

  ngOnInit() {
    this.user = this.VehicularServices.authservice.user;
    this.getTableData();
  }

  private getTableData(): void {
    this.vehiculosList = [];
    if (this.hasPermiso.hasPermiso(['listado_vehicular'], this.user)) {
      this.VehicularServices.listVehicular().subscribe((resp: any) => {
        // this.es_directivo = resp.directivo;
        console.log(resp);
        this.reportes_all = resp.vehiculos.data;
        this.pageSize = 0;
        this.rows = 10;
        this.statustable(this.showtableid);
      })
    }
  }

  //Estado en el cual cambia la tabla (Mis reportes - reportes all- reportes por area) 
  public statustable(isusuario: number) {
    if (isusuario === 1) {
      // solo los que coincidan con el usuario logueado
      this.showdatetable = this.reportes_all.filter(
        (item: any) => item.id_usuario === this.user.id
      );
      this.showtableid = 1;
    } else
      //    if (isusuario === 2) {
      //   // mostrar todos los de reporte_generals
      //   this.showdatetable = this.reporte_generals;
      //   this.showtableid = 2;

      // } else 
      if (isusuario === 3) {
        // mostrar todos los de reportes_all
        this.showdatetable = this.reportes_all;
        this.showtableid = 3;

      } else {
        // en caso de que manden otro número, lo dejamos vacío
        this.showdatetable = [];
      }
  }
  // *********tabla**********

  // Desabilita los mensajes
  disabled() {
    this.text_validation_success = null;
    this.text_validation = null;
    this.valid_success = null;
    this.valid = null;
  }
  actualizartabla() {
    this.getTableData();
    this.valid_success = "Se Actualizó la tabla!"

  }

  servicioVehicular(tipo: string) { /**
   * solicitar servicio de motor / llantas
   */
    let formdata = new FormData();

    formdata.append("tipo_servicio", tipo);
    formdata.append("km_registrado", this.vehiculo_selected.kilometraje_total);
    formdata.append("estado_servicio", "Pendiente");
    formdata.append("id_registros_vehicular", this.vehiculo_selected.id_registros_vehicular);

    console.log(formdata.get("id_registros_vehicular"));
    console.log(this.vehiculo_selected.id_registros_vehicular);


    this.VehicularServices.storeServicio(formdata).subscribe((resp: any) => {
      console.log(resp);

    });
  }


  selectsolicitud(vehivulo: any) {
    this.vehiculo_selected = vehivulo;
  }

  selectUsuario(vehiculo: any) {
    this.vehiculo_selected = vehiculo;
  }

  deleteUsuario() {
    this.VehicularServices.deleteServicio(this.vehiculo_selected.id_servicios_vehicular).subscribe((resp: any) => {
      console.log(resp);

      if (resp.message == 200) {
        this.valid_success = 'El reporte se ha eliminado correctamente!';
        this.getTableData();
      } else {
        this.valid = "¡Intente mas tarde!"
      }
    });
  }

  //  getTableDataGeneral() {
  //   this.vehiculosList = [];
  //   this.serialNumberArray = [];
  //   this.vehiculos_generals.map((res: any, index: number) => {
  //     const serialNumber = index + 1;
  //     if (index >= this.skip && serialNumber <= this.limit) {

  //       this.vehiculosList.push(res);
  //       this.serialNumberArray.push(serialNumber);
  //     }
  //   });
  // };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  // public searchData(value: any): void {
  //   this.dataSource.filter = value.trim().toLowerCase();
  //   this.vehiculosList = this.dataSource.filteredData;
  // }

  // public sortData(sort: any) {
  //   const data = this.vehiculosList.slice();

  //   if (!sort.active || sort.direction === '') {
  //     this.vehiculosList = data;
  //   } else {
  //     this.vehiculosList = data.sort((a: any, b: any) => {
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



}
