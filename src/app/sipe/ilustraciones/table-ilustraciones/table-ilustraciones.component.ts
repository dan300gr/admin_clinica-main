import { Component, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { IlustracionesService } from '../service/ilustraciones.service';
import { EstadoreporteService } from '../../service/estadoreporte.service';
import { HasPermisoService } from 'src/app/shared/directives/has-permiso.service';

// importaciones para la tabla
import { Table } from 'primeng/table';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

declare var $: any;

interface data {
  value: string;
  nombre: string;
}

@Component({
  selector: 'app-table-ilustraciones',
  templateUrl: './table-ilustraciones.component.html',
  styleUrls: ['./table-ilustraciones.component.scss']
})
export class TableIlustracionesComponent {
  // @ViewChild('closebutton') closebutton: any;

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
  showtableid: any = 1;


  valid: any = '';
  valid_success: any = null;

  // insersion para cambiar el estado
  public liga: string = '';
  public observaciones: string = '';
  // estado del reporte
  public Estado_reporte: any;
  public tipo_estado: string = "";
  public tipo_estado_select: data[] = [
    // { value: '1', nombre: 'Pendiente' },
    { value: 'Procesando', nombre: 'Procesar' },
    { value: 'Finalizado', nombre: 'Finalizar' },
    { value: 'Informe', nombre: 'Informar' },
    { value: 'Reportado', nombre: 'Reportar' },

  ];
  // usuario sesion
  public user: any;
  // constructor
  constructor(
    public IlustrcionServices: IlustracionesService,
    public EstadoReportesServices: EstadoreporteService,
    public hasPermiso: HasPermisoService,
  ) {

  }

  ngOnInit() {
    this.user = this.IlustrcionServices.authservice.user;
    this.getTableData();
  }

  // Obtener datos de la tabla asi como los permisos
  private getTableData(): void {
    this.reporteList = [];
    if (this.hasPermiso.hasPermiso(['listado_diseño'], this.user)) {
      this.IlustrcionServices.listGrafico().subscribe((resp: any) => {
        this.reportes_all = resp.reportes.data;
        console.log(resp.reportes.data);
      })
    }
    this.IlustrcionServices.listGraficoCommon(this.user.id).subscribe((resp: any) => {
      this.es_directivo = resp.directivo;
      this.reporte_generals = resp.reporte.data;
      // console.log(resp.reporte.data);
      // this.showdatetable = resp.reporte.data;
      // this.totalData = resp.reporte.data.length;
      this.pageSize = 0;
      this.rows = 10;
      this.statustable(this.showtableid);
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
  // Seleccion para vista reporte
  selectUsuario(usuario: any) {
    this.usuario_selected = usuario;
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
  // seleccion para eliminar registro
  selectopciones(ilustracion: any) {
    this.opciones_selected = ilustracion;
    // console.log(this.opciones_selected.id_reporte_grafico);
  }
  // conexion con el servicio
  deleteIlustraciones() {
    this.IlustrcionServices.deleteGrafico(this.opciones_selected.id_reporte_grafico).subscribe((resp: any) => {
      console.log(resp);

      if (resp.message == 200) {
        this.valid_success = 'El reporte se ha eliminado correctamente!';
        this.getTableData();
      } else {
        this.valid = "¡Intente mas tarde!"
      }
    });
  }

  // estado de cada uno de los reportes
  getEstadoTexto(data: any): { style: string, nombre: string } {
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

  //notificar usuario en los reportes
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

  //notificar con permisos avanzados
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

}
