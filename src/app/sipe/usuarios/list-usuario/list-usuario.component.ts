import { Component } from '@angular/core';
import { UsuariosService } from '../service/usuarios.service';
import { MatTableDataSource } from '@angular/material/table';
import { HasPermisoService } from 'src/app/shared/directives/has-permiso.service';

declare var $: any;

// importaciones para la tabla
import { Table } from 'primeng/table';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

@Component({
  selector: 'app-list-usuario',
  templateUrl: './list-usuario.component.html',
  styleUrls: ['./list-usuario.component.scss']
})
export class ListUsuarioComponent {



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


  // public totalData = 0; 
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
  showtableid: any = 2;

  valid: any = '';
  valid_success: any = null;


  public usuariosList: any = [];

  public searchDataValue = '';
  public lastIndex = 0;


  public usuarios_generals: any = [];

  public user: any;

  constructor(
    public UsuarioServices: UsuariosService,
    public hasPermiso: HasPermisoService,
  ) {

  }

  ngOnInit() {
    this.user = this.UsuarioServices.authservice.user;
    this.getTableData();
  }

  private getTableData(): void {
    this.usuariosList = [];
    // this.serialNumberArray = [];

    if (this.hasPermiso.hasPermiso(['listado_usuario'], this.user)) {
      this.UsuarioServices.listUsers().subscribe((resp: any) => {
        // console.log(resp.usuarios.data);
        this.reportes_all = resp.usuarios.data;
      })
    }


    this.UsuarioServices.listGraficoCommon(this.user.id).subscribe((resp: any) => {
      // this.totalData = resp.usuarios.data.length;
      // console.log(resp.usuarios.data);
      this.usuarios_generals = resp.usuarios.data;
      this.es_directivo = resp.directivo;
      this.reporte_generals = resp.usuarios.data;
      console.log(resp.usuarios.data);
      // this.showdatetable = resp.reporte.data;
      // this.totalData = resp.reporte.data.length;
      this.pageSize = 0;
      this.rows = 10;
      this.statustable(this.showtableid);
    })
  }

  public statustable(isusuario: number) {
    if (isusuario === 2) {
      // mostrar todos los de reporte_generals
      this.showdatetable = this.reporte_generals;
      this.showtableid = 2;

    } else if (isusuario === 1) {
      // mostrar todos los de reportes_all
      this.showdatetable = this.reportes_all;
      this.showtableid = 1;
    } else {
      // en caso de que manden otro número, lo dejamos vacío
      this.showdatetable = [];
    }
  }
  // Desabilita los mensajes
  disabled() {
    this.valid_success = null;
    this.valid = null;
  }
  actualizartabla() {
    this.getTableData();
    this.valid_success = "Se Actualizó la tabla!"

  }

  selectUsuario(usuario: any) {
    this.usuario_selected = usuario;
  }

  deleteUsuario() {
    this.UsuarioServices.deleteUsuario(this.usuario_selected.id).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 200) {
        this.valid_success = 'El usuario se ha eliminado correctamente!';
        this.getTableData();
      } else {
        this.valid = "¡Intente mas tarde!"
      }
    });
  }



}
