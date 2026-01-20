import { Component, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { HasPermisoService } from 'src/app/shared/directives/has-permiso.service';
import { InventarioService } from '../service/inventario.service';

// Exportaciones
import { Table } from 'primeng/table';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

@Component({
  selector: 'app-inventario-general',
  templateUrl: './inventario-general.component.html',
  styleUrls: ['./inventario-general.component.scss']
})
export class InventarioGeneralComponent {
  //  p-table reference para resetear desde TS 
  @ViewChild('dt') dt!: Table;

  // Campos formulario 
  public nombre_bodega: string = '';
  public tipo_bodega: string = '';
  public observaciones_bodega: string = '';
  public id_empresa: string = '';
  public empresas: any[] = [];

  // alertas   
  valid_form: boolean = false;
  valid_form_success: boolean = false;
  text_validation: string | null = null;

  // Alertas tabla 
  valid_success: string | null = null;
  valid: string | null = null;

  //  Data tabla 
  public user: any;
  public showdatetable: any[] = [];
  public bodegas_all: any[] = [];

  // PrimeNG 
  public pageSize: number = 0;  
  public rows: number = 10;     
  public showFilter: boolean = false;

  // Select
  public opciones_selected: any = null;

  constructor(
    public BodegaService: InventarioService,
    public hasPermiso: HasPermisoService
  ) {}

  ngOnInit() {
    this.user = this.BodegaService?.authservice?.user;
    this.getTableData();


    this.BodegaService.listConfigBodega().subscribe((resp: any) => {
      this.empresas = resp?.empresas ?? [];
    });
  }

  // Carga de datos
  private getTableData(): void {
    this.bodegas_all = [];
    this.showdatetable = [];

    this.BodegaService.listBodega().subscribe((resp: any) => {
      const data = resp?.bodegas?.data ?? resp?.bodegas ?? [];
      this.bodegas_all = data;
      this.showdatetable = data;
      this.pageSize = 0; 
      if (this.dt) this.dt.reset();
    });
  }

  actualizartabla() {
    this.getTableData();
    this.valid_success = '¡Se actualizó la tabla!';
  }

  disabled() {
    this.valid_form = false;
    this.valid_form_success = false;
    this.text_validation = null;
    this.valid_success = null;
    this.valid = null;
  }

  // Registro
  save() {
    this.valid_form = false;
    if (!this.nombre_bodega || !this.tipo_bodega || !this.id_empresa) {
      this.valid_form = true;
      return;
    }

    const formdata = new FormData();
    formdata.append('nombre_bodega', this.nombre_bodega);
    formdata.append('tipo_bodega', this.tipo_bodega);
    formdata.append('descripcion_bodega', this.observaciones_bodega);
    formdata.append('id_empresa', this.id_empresa);

    this.valid_form_success = false;
    this.text_validation = null;

    this.BodegaService.storeBodega(formdata).subscribe((resp: any) => {
      if (resp?.message == 403) {
        this.text_validation = resp?.message_text ?? 'Error de validación';
      } else {
        this.valid_form_success = true;
        // limpia form
        this.nombre_bodega = '';
        this.tipo_bodega = '';
        this.observaciones_bodega = '';
        this.id_empresa = '';
        // refresca lista
        this.getTableData();
      }
    });
  }

  //  Exportaciones 
  exportPDF(dt: Table) {
    const data = dt.filteredValue || this.showdatetable;
    const doc = new jsPDF();
    autoTable(doc, {
      head: [['ID', 'Nombre', 'Tipo', 'Empresa']],
      body: (data || []).map((r: any) => [
        r.id_inventario_general,
        r.nombre_bodega,
        r.tipo_bodega,
        r.nombre_empresa,
      ])
    });
    doc.save('inventario-general.pdf');
  }

  exportExcel(dt: Table) {
    const data = dt.filteredValue || this.showdatetable;
    if (!data?.length) return;
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Inventario');
    const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(blob, 'inventario-general.xlsx');
  }

  exportCSV(dt: Table) {
    const data = dt.filteredValue || this.showdatetable;
    if (!data?.length) return;
    const headers = Object.keys(data[0]);
    const csvRows: string[] = [];
    csvRows.push(headers.join(','));
    for (const row of data) {
      const values = headers.map(h => `"${row[h] ?? ''}"`);
      csvRows.push(values.join(','));
    }
    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, 'inventario-general.csv');
  }

  //  Eliminar 
  selectopciones(bodega: any) {
    this.opciones_selected = bodega;
  }

  deleteBodega() {
    if (!this.opciones_selected) return;
    this.BodegaService
      .deleteBodega(this.opciones_selected.id_inventario_general)
      .subscribe((resp: any) => {
        if (resp?.message == 200 || resp?.status === 200) {
          this.valid_success = '¡La bodega se ha eliminado correctamente!';
          this.getTableData();
        } else {
          this.valid = '¡Intente más tarde!';
        }
      });
  }

  //  Botón refresh
  PageSize() {
    this.pageSize = 0;
    if (this.dt) this.dt.reset();
    this.actualizartabla();
  }
}
