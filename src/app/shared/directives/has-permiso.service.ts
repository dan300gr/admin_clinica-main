import { Injectable } from '@angular/core';

/********** NECESARIO PARA DATATABLES ********/

// para forzar el render de *ngFor antes de inicializar DataTables
// import { ChangeDetectorRef } from '@angular/core';
// para dataTable, botones, fuente y css
// import DataTable from 'datatables.net-dt';
// import 'datatables.net-responsive-dt';
// import 'datatables.net-buttons';
// import 'datatables.net-buttons/js/buttons.html5.js';
// import 'datatables.net-buttons/js/buttons.print.js';
// import 'datatables.net-buttons/js/buttons.colVis.js';
// import 'datatables.net-responsive-dt';

// import * as JSZip from 'jszip';
// import * as pdfMake from 'pdfmake/build/pdfmake';
// import * as pdfFonts from 'pdfmake/build/vfs_fonts';
// declare var $: any;

// // Requerido para exportar
// (window as any).JSZip = JSZip;
// // para registrar las fuentes
// (pdfMake as any).vfs = (pdfFonts as any).vfs;

// Importaciones de DataTables de forcegx
import { Table } from 'primeng/table';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';



@Injectable({
  providedIn: 'root'
})
export class HasPermisoService {

  hasPermiso(permissions: string[], user: any): boolean {
    return user?.roles?.includes('Super-Admin')
      || permissions.some(permission => user?.permissions?.includes(permission));
  }

  isStatus(data: any, estado: string) {

    const estados = data?.estado_reporte;

    // Si no hay array o está vacío, return false
    if (!Array.isArray(estados) || estados.length === 0) {
      return false;
    }

    // Último estado
    const ultimoEstado = estados[estados.length - 1]?.estado_reporte;
    return ultimoEstado === estado;

    // let ultimoestado = data.estado_reporte[data.estado_reporte.length - 1].estado_reporte;
    // return !!data.estado_reporte.length && ultimoestado === estado;





  }

  // Descarga PDF del contenido del modal con html canvas
  async downloadPDF(id_reporte: any) {

    const element = document.getElementById('pdfContent');
    if (!element) return;
    try {
      console.log("descargar reporte", id_reporte);

      const canvas = await (await import('html2canvas')).default(element, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'letter');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const imgProps = (pdf as any).getImageProperties(imgData);
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      const fileName = `ID_${id_reporte || 'reporte'}.pdf`;
      pdf.save(fileName);
    } catch (err) {
      console.error('Error generando PDF', err);
    }
  }


  /**
   * Eliminar el código del html de las tablas y funciones relacionadas: (porque ya lo implementa DataTables)
   *  matSortChange, mat-sort-header y div.table_footer
   * 
   * Agregar el id a la tabla: id="dtabla"  (para inicializar DataTables)
   * 
   * Llamar a este método en ngAfterViewInit(){ } 
   * 
   * Usar data_generals en el *ngFor en lugar de dataList
   *  (porque para la paginación DataTables usa el de *ngFor, y dataList es el limitado por página (10). data_generals tiene todos)
   */
  renderPluggingsDataTables(): void {
    //   setTimeout(() => {
    //     $('#dtabla').DataTable({
    //     // new DataTable(`#dtabla`, {
    //       destroy: true,  
    //       paging: true,
    //       searching: true,
    //       ordering: true,
    //       pageLength: 10,
    //       dom: 'Bfrtip', // activa botones
    //       responsive: true,
    //       buttons: [
    //         { extend: 'copy', className: 'btn btn-primary' },
    //         { extend: 'csv', className: 'btn btn-success' },
    //         { extend: 'excel', className: 'btn btn-info' },
    //         { extend: 'pdf', className: 'btn btn-danger' },
    //         { extend: 'print', className: 'btn btn-warning' },
    //         { extend: 'colvis', className: 'btn btn-secondary' }
    //       ],
    //       language: {
    //         url: 'https://cdn.datatables.net/plug-ins/1.13.7/i18n/es-ES.json'
    //       },
    //     })
    //   }, 8000); // 8 segundos después de la carga de los datos de la tablas
  }
}
