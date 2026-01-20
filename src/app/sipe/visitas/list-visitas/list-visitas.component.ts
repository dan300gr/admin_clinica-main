import { Component } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { VisitasService } from '../service/visitas.service';
import { HasPermisoService } from 'src/app/shared/directives/has-permiso.service';
import { EstadoreporteService } from '../../service/estadoreporte.service';

// importaciones para la tabla
import { Table } from 'primeng/table';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

declare var $: any;
@Component({
  selector: 'app-list-visitas',
  templateUrl: './list-visitas.component.html',
  styleUrls: ['./list-visitas.component.scss']
})
export class ListVisitasComponent {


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
  // dataSource!: MatTableDataSource<any>;
  // public showFilter = false;
  // public searchDataValue = '';
  // public lastIndex = 0;
  // public pageSize = 10;
  // public totalData = 0;
  // public skip = 0;
  // public limit: number = this.pageSize;
  // public pageIndex = 0;
  // public serialNumberArray: Array<number> = [];
  // public currentPage = 1;
  // public pageNumberArray: Array<number> = [];
  // public pageSelection: Array<any> = [];
  // public totalPages = 0;
  //Variable directivo
  public es_directivo = false;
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
  public visitasList: any = [];

  public reporte_generals: any = [];
  public reportes_all: any = [];
  public showdatetable: any = [];
  // abrie modales 
  // public usuario_selected: any;
  // mensajes del servicio de la api 
  showtableid: any = 1;
  valid: any = '';
  valid_success: any = null;


  public visitas_generals: any = [];
  public visita_selected: any;

  public user: any;

  constructor(
    public VisitaServices: VisitasService,
    public hasPermiso: HasPermisoService,
    public EstadoReportesServices: EstadoreporteService,

  ) {

  }

  ngOnInit() {
    this.user = this.VisitaServices.authservice.user;
    this.getTableData();
  }

  private getTableData(): void {
    this.visitasList = [];
    if (this.hasPermiso.hasPermiso(['listado_visita'], this.user)) {
      this.VisitaServices.listVisita().subscribe((resp: any) => {
        console.log(resp);
        this.reportes_all = resp.visitas.data;

      })
    }

    this.VisitaServices.listVisitaCommon(this.user.id).subscribe((resp: any) => {

      console.log(resp);

      this.es_directivo = resp.directivo;
      this.reporte_generals = resp.visitas.data;
      // this.showdatetable = resp.visitas.data;
      // this.totalData = resp.reporte.data.length;
      this.pageSize = 0;
      this.rows = 10;
      this.statustable(this.showtableid);
      // this.totalData = resp.visitas.data.length;

    })
  }
  //Estado en el cual cambia la tabla (Mis reportes - reportes all- reportes por area) 
  public statustable(isusuario: number) {
    if (isusuario === 1) {
      // solo los que coincidan con el usuario logueado
      this.showdatetable = this.reporte_generals.filter(
        (item: any) => item.id_usuario === this.user.id
      );
      this.showtableid = 1;
    } else if (isusuario === 2) {
      // mostrar todos los de reporte_generals
      this.showdatetable = this.reporte_generals;
      this.showtableid = 2;

    } else if (isusuario === 3) {
      // mostrar todos los de reportes_all
      this.showdatetable = this.reportes_all;
      this.showtableid = 3;

    } else {
      // en caso de que manden otro número, lo dejamos vacío
      this.showdatetable = [];
    }
  }
  // *********tabla**********
  selectUsuario(visita: any) {
    this.visita_selected = visita;
  }

  deleteUsuario() {
    this.VisitaServices.deleteVisita(this.visita_selected.id_reporte_visita).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 200) {
        this.valid_success = 'El reporte se ha eliminado correctamente!';
        this.getTableData();
      } else {
        this.valid = "¡Intente mas tarde!"
      }
    });
  }

  disabled() {
    this.valid_success = null;
    this.valid = null;
  }

  actualizartabla() {
    this.getTableData();
    this.valid_success = "Se Actualizó la tabla!"

  }

}
