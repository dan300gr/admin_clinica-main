import { Component } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { HasPermisoService } from 'src/app/shared/directives/has-permiso.service';

// Importaciones de DataTables (ya las tienes)
import { Table } from 'primeng/table';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';


@Component({
  selector: 'app-table-component',
  templateUrl: './table-component.component.html',
  styleUrls: ['./table-component.component.scss']
})
export class TableComponentComponent {

  // variables tabla con ForceGx
  // datatable: any;
  // public reporteList: any = [];
  // dataSource!: MatTableDataSource<any>;
  // public pageSize = 7;
  // public totalData = 0;
  // public showFilter = false;
  // public rows = 0;

  exportExcel(dt: Table) {
    // const data = dt.filteredValue || this.showdatetable; // usa lo filtrado o todos
    // if (!data.length) return;

    // const worksheet = XLSX.utils.json_to_sheet(data);
    // const workbook = XLSX.utils.book_new();
    // XLSX.utils.book_append_sheet(workbook, worksheet, 'Datos');
    // const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    // const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    // saveAs(blob, 'tabla.xlsx');
  }
  exportCSV(dt: Table) {
    // const data = dt.filteredValue || this.showdatetable; // usa lo filtrado o todos

    // Encabezados
    // const headers = Object.keys(data[0]);
    // const csvRows = [];
    // csvRows.push(headers.join(',')); // "name,email"

    // Filas
    // for (const row of data) {
    //   const values = headers.map(h => `"${row[h]}"`); // cada campo entre comillas
    //   csvRows.push(values.join(','));
    // }

    // Crear archivo CSV
    // const csvString = csvRows.join('\n');
    // const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    // saveAs(blob, 'tabla.csv');
  }

}
