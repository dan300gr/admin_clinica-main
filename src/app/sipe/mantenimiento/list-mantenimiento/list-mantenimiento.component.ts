import { Component, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MantenimientoService } from '../service/mantenimiento.service';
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
  selector: 'app-list-mantenimiento',
  templateUrl: './list-mantenimiento.component.html',
  styleUrls: ['./list-mantenimiento.component.scss']
})
export class ListMantenimientoComponent {
  // @ViewChild('closebutton') closebutton: any;

  //  ****** Data ForceGX para exportación*******
  exportPDF(dt: Table) {
    const data = dt.filteredValue || this.showdatetable; // usa lo filtrado o todos
    const doc = new jsPDF();
    autoTable(doc, {
      head: [['Titulo', 'Responsable', 'Fecha limite', 'Estado']],
      // Mapeo flexible para mantenimiento (fallback a campos conocidos)
      body: data.map((c: any) => [
        c.id_reporte_sistemas,
        c.titulo || c.asunto || c.descripcion || c.nombre || c.nombre_disenio || c.motivo_sistemas || '-',
        c.tecnico || c.responsable || c.nameuser || c.usuario || '-',
        c.fecha_limite || c.fecha_compromiso || c.fecha_final || c.fecha || c.fecha_inicial || '-',
        this.getEstadoTexto(c).nombre
      ]),
    });
    doc.save('mantenimiento.pdf');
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
    saveAs(blob, 'mantenimiento.xlsx');
  }

  exportCSV(dt: Table) {
    const data = dt.filteredValue || this.showdatetable; // usa lo filtrado o todos
    if (!data.length) return;

    // Encabezados
    const headers = Object.keys(data[0]);
    const csvRows: string[] = [];
    csvRows.push(headers.join(',')); // "name,email"

    // Filas
    for (const row of data) {
      const values = headers.map(h => `"${(row[h] ?? '').toString().replace(/"/g, '""')}"`); // cada campo entre comillas y escapado
      csvRows.push(values.join(','));
    }

    // Crear archivo CSV
    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, 'mantenimiento.csv');
  }
  //  ****** Data ForceGX *******

  //Variable directivo
  public es_directivo = false;
  // agregar bandera que filtre de 'mis reportes' o 'reportes de area'
  public list_propios: boolean = false;
  // variables tabla con ForceGx
  datatable: any;
  public reporteList: any = [];
  dataSource!: MatTableDataSource<any>;
  public pageSize: number = 0;
  public showFilter = false;
  public rows = 0;

      showtableid: any = 1;
  // variables para guardar datos
  public reporte_generals: any = [];
  public reportes_all: any = [];
  public showdatetable: any = [];

  // abrir modales
  public opciones_selected: any;
  public mantenimiento_selected: any; // modal (naming “oficial”)
  public tiket_selected: any;         // << alias para que el HTML funcione
  public usuario_selected: any;

  // mensajes del servicio de la api
  text_validation_success: any = null;
  text_validation: any = null;

  valid: any = '';
  valid_success: any = null;

  // inserción para cambiar el estado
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
    public MantenimientoServices: MantenimientoService,
    public EstadoReportesServices: EstadoreporteService,
    public hasPermiso: HasPermisoService,
  ) { }

  ngOnInit() {
    this.user = this.MantenimientoServices.authservice.user;
    this.getTableData();
  }

  // Obtener datos de la tabla asi como los permisos
  private getTableData(): void {
    this.reporteList = [];
    if (this.hasPermiso.hasPermiso(['listado_mantenimiento'], this.user)) {
      this.MantenimientoServices.listMantenimiento().subscribe((resp: any) => {
        this.reportes_all = resp.tikets?.data || [];
      })
    }

    this.MantenimientoServices.listMantenimientoCommon(this.user.id).subscribe((resp: any) => {
    this.es_directivo = resp.directivo;
    this.reporte_generals = resp.tikets.data || [];

    this.pageSize = 10;
    this.rows = 10;
    this.statustable(this.showtableid);
    console.log(this.reporte_generals);
  });
}

  //Estado en el cual cambia la tabla (Mis reportes - reportes all- reportes por area)
  public statustable(isusuario: number) {
    if (isusuario === 1) {
      // solo los que coincidan con el usuario logueado
      this.showdatetable = this.reporte_generals.filter(
        (item: any) => (item.id_usuario ?? item.id_user) === this.user.id
      );
      this.showtableid = 1;
    } else if (isusuario === 2) {
      // mostrar todos los de reporte_generals
      this.showdatetable = this.reporte_generals;
      this.showtableid = 2;
    } else if (isusuario === 3) {
      // mostrar todos los de reportes_all
      this.showdatetable = this.reportes_all;
    } else {
      // en caso de que manden otro número, lo dejamos vacío
      this.showdatetable = [];
      this.showtableid = 3;
    }
  }
  // *********tabla**********

  // Deshabilita los mensajes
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

  // Selección para vista reporte
  selectUsuario(usuario: any) {
    this.usuario_selected = usuario;
  }

  // modal
  selectsolicitud(mantenimiento: any) {
    this.mantenimiento_selected = mantenimiento;
    this.tiket_selected = mantenimiento;

    this.tipo_estado = "";
    this.observaciones = "";
    this.text_validation_success = false;
    this.text_validation = null;

    const tieneHistorial =
      (Array.isArray(mantenimiento?.estado_reporte) && mantenimiento.estado_reporte.length) ||
      !!mantenimiento?.estado;
    if (tieneHistorial) {
      this.tipo_estado_select = this.tipo_estado_select.filter(
        item => item.value !== 'Procesando'
      );
    }
  }
  selectopciones(mantenimiento: any) {
    this.opciones_selected = mantenimiento;
    this.tiket_selected = mantenimiento;
  }

  // conexión con el servicio
  deleteMantenimiento() {
    if (!this.tiket_selected) return;

    this.MantenimientoServices.deleteMantenimiento(this.tiket_selected.id_reporte_sistemas).subscribe((resp: any) => {
      this.getTableData();

      // cerrar modal
      const modalId = `#delete_ticket-${this.tiket_selected.id_reporte_sistemas}`;
      try {
        $(modalId).modal?.('hide');
      } catch (_) {}
      $('.modal-backdrop').remove();
      $('body').removeClass('modal-open').removeAttr('style');

      this.valid_success = 'El reporte se ha eliminado correctamente!';
      this.tiket_selected = null;
      this.opciones_selected = null;
    }, _err => {
      this.valid = "¡Intente más tarde!";
    });
  }


  // estado de cada uno de los reportes
  getEstadoTexto(data: any): { style: string, nombre: string } {
    const historial = Array.isArray(data?.estado_reporte) ? data.estado_reporte : [];
    const ultimo = historial.length ? (historial[historial.length - 1].estado_reporte) : (data?.estado ?? data?.tipo_estado);

    if (!ultimo) {
      return { style: 'status-orange', nombre: 'Pendiente' };
    }

    switch (ultimo) {
      case 'Procesando':
      case '2':
        return { style: 'status-blue', nombre: 'Procesando' };
      case 'Finalizado':
      case 'Completado':
      case '3':
        return { style: 'status-green', nombre: 'Completado' };
      case 'Informe':
        return { style: 'status-purple', nombre: 'Informe' };
      case 'Reportado':
      case 'Complicación':
      case '4':
        return { style: 'status-red', nombre: 'Complicación' };
      default:
        return { style: 'status-blue', nombre: 'Desconocido' };
    }
  }

  //notificar usuario en los reportes
  notificarUsuario(reporte: any) {
    if (!this.observaciones) {
      this.text_validation = 'Te falta insertar observaciones';
      return;
    }

    const data = {
      id_usuario: this.user.id,
      id_rol_reporte: reporte.id_rol_reporte,
      estado_reporte: 'Informe',
      observaciones: this.observaciones ? this.observaciones : null,
    };
    this.text_validation_success = false;
    this.text_validation = null;
    this.EstadoReportesServices.storeEstado(data).subscribe((resp: any) => {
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

    if ((this.tipo_estado === 'Finalizado' || this.tipo_estado === 'Completado') && !this.observaciones) {
      this.text_validation = 'Te falta insertar observaciones';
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
