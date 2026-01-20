import { Component } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { EmpresasService } from '../service/empresas.service';
import { HasPermisoService } from 'src/app/shared/directives/has-permiso.service';
declare var $: any;

// importaciones para la tabla
import { Table } from 'primeng/table';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

@Component({
  selector: 'app-list-empresa',
  templateUrl: './list-empresa.component.html',
  styleUrls: ['./list-empresa.component.scss']
})
export class ListEmpresaComponent {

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

  // / agregar bandera que filtre de 'mis reportes' o 'reportes de area'
  public list_propios: boolean = false;
  // variables tabla con ForceGx
  datatable: any;
  public reporteList: any = [];
  dataSource!: MatTableDataSource<any>;
  public pageSize = 10;
  public showFilter = false;
  public rows = 0;
  // variables para guardar datos
  // public reporte_generals: any = [];
  public empresasList: any = [];
  // public totalData = 0;
  // public reportes_all: any = [];
  public showdatetable: any = [];

  // dataSource!: MatTableDataSource<any>;
  // public showFilter = false;
  // public searchDataValue = '';
  // public lastIndex = 0;
  // public pageSize = 10;
  // public skip = 0;
  // public limit: number = this.pageSize;
  // public pageIndex = 0;
  // public serialNumberArray: Array<number> = [];
  // public currentPage = 1;
  // public pageNumberArray: Array<number> = [];
  // public pageSelection: Array<any> = [];
  // public totalPages = 0;

  public empresa_generals: any = [];
  public empresa_selected: any;

  valid: any = '';
  valid_success: any = null;

  public user: any;

  constructor(
    public EmpresaServices: EmpresasService,
    public hasPermiso: HasPermisoService,
  ) {

  }
  ngOnInit() {
    this.user = this.EmpresaServices.authService.user;
    this.getTableData();
  }
  ngAfterViewInit(): void {
    this.hasPermiso.renderPluggingsDataTables();
  }

  private getTableData(): void {
    // this.empresasList = [];
    this.EmpresaServices.listEmpresas().subscribe((resp: any) => {
      console.log(resp.empresas.data);
      this.pageSize = 0;
      this.rows = 10;
      this.showdatetable = resp.empresas.data;
      // this.empresa_generals = resp.empresas.data;
    })
  }

  selectEmpresa(empresa: any) {
    this.empresa_selected = empresa;
  }

  deleteEmpresa() {
    this.EmpresaServices.deleteEmpresa(this.empresa_selected.id_empresa).subscribe((resp: any) => {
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

  //  getTableDataGeneral() {
  //   this.empresasList = [];
  //   this.serialNumberArray = [];
  //   this.empresa_generals.map((res: any, index: number) => {
  //     const serialNumber = index + 1;
  //     if (index >= this.skip && serialNumber <= this.limit) {

  //       this.empresasList.push(res);
  //       this.serialNumberArray.push(serialNumber);
  //     }
  //   });
  // };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  // public searchData(value: any): void {
  //   this.dataSource.filter = value.trim().toLowerCase();
  //   this.empresasList = this.dataSource.filteredData;
  // }

  // public sortData(sort: any) {
  //   const data = this.empresasList.slice();

  //   if (!sort.active || sort.direction === '') {
  //     this.empresasList = data;
  //   } else {
  //     this.empresasList = data.sort((a: any, b: any) => {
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