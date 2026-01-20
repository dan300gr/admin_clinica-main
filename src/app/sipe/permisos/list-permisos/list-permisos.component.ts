import { Component } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { EstadoreporteService } from '../../service/estadoreporte.service';
import { PermisosService } from '../service/permisos.service';
import { HasPermisoService } from 'src/app/shared/directives/has-permiso.service';

// Tabla / exportaciones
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
  selector: 'app-list-permisos',
  templateUrl: './list-permisos.component.html',
  styleUrls: ['./list-permisos.component.scss']
})
export class ListPermisosComponent {
  // ****** Data ForceGX para exportación *******
  exportPDF(dt: Table) {
    const data = dt.filteredValue || this.showdatetable; // usa lo filtrado o todos
    const doc = new jsPDF();
    autoTable(doc, {
      head: [['ID','Motivo', 'Solicitante', 'Fecha', 'Estado']],
      body: data.map((r: any) => [
        r.id_reportes_permiso,
        r.tipo_permiso,
        r.nameuser ?? r.usuario ?? '',
        r.fecha ?? r.created_at ?? '',
        this.getEstadoTexto(r).nombre
      ]),
    });
    doc.save('permisos.pdf');
  }

  exportExcel(dt: Table) {
    const data = dt.filteredValue || this.showdatetable;
    if (!data?.length) return;
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Permisos');
    const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(blob, 'permisos.xlsx');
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
    saveAs(blob, 'permisos.csv');
  }
  // ****** Data ForceGX *******

  // Variable directivo
  public es_directivo = false;
  // bandera de vista
  public list_propios = false;

  // tabla
  datatable: any;
  public permisosList: any[] = [];
  dataSource!: MatTableDataSource<any>;
  public pageSize: number = 0;
  public showFilter = false;
  public rows = 0;

  showtableid: any = 1;

  // datos
  public usuarios_generals: any[] = [];
  public reportes_all: any[] = [];
  public showdatetable: any[] = [];

  // selección / modales
  public opciones_selected: any;
  public permiso_selected: any;
  public usuario_selected: any;

  // mensajes UI
  text_validation_success: string | null = null;
  text_validation: string | null = null;
  valid: any = '';
  valid_success: any = null;

  // inputs de estado
  public observaciones: string = '';
  public tipo_estado: string = '';
  public tipo_estado_select: data[] = [
    { value: 'RH', nombre: 'Procesar a Recursos Humanos' },
    { value: 'Director', nombre: 'Procesar a Dirección' },
    { value: 'Contralor', nombre: 'Procesar a Contraloría' },
    { value: 'Aprobado', nombre: 'Aprobar' },
    { value: 'Informe', nombre: 'Informar' },
    { value: 'Reportado', nombre: 'Reportar' },
  ];

  // usuario sesión
  public user: any;

  constructor(
    public PermisoServices: PermisosService,
    public EstadoReportesServices: EstadoreporteService,
    public hasPermiso: HasPermisoService,
  ) {}

  ngOnInit() {
    this.user = this.PermisoServices.authservice.user;
    this.getTableData();
  }

  // Obtener datos de la tabla y permisos
  private getTableData(): void {
    this.permisosList = [];


    if (this.hasPermiso.hasPermiso(['listado_permiso'], this.user)) {
      this.PermisoServices.listPermiso?.().subscribe((resp: any) => {
      this.reportes_all = resp.reporte.data;
      console.log(resp.reporte.data);

      });
    }
    // Common
    this.PermisoServices.listPermisoCommon(this.user.id).subscribe((resp: any) => {
      this.es_directivo = resp.directivo;
      this.usuarios_generals = resp.reporte?.data ?? resp.reporte ?? [];

      // this.showdatetable = this.usuarios_generals;
      this.pageSize = 0;
      this.rows = 10;
      this.statustable(this.showtableid);
      console.log(resp.reporte.data);
    });
  }

  //Estado en el cual cambia la tabla (Mis reportes - reportes all- reportes por area)
  public statustable(isusuario: number) {
    if (isusuario === 1) {
      // solo los que coincidan con el usuario logueado
      this.showdatetable = this.usuarios_generals.filter(
        (item: any) => item.id_usuario === this.user.id
      );
      this.showtableid = 1;
    } else if (isusuario === 2) {
      // mostrar todos los de reporte_generals
      this.showdatetable = this.usuarios_generals;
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

  // Deshabilita mensajes
  disabled() {
    this.text_validation_success = null;
    this.text_validation = null;
    this.valid_success = null;
    this.valid = null;
  }

  actualizartabla() {
    this.getTableData();
    this.valid_success = '¡Se actualizó la tabla!';
  }

  selectUsuario(usuario: any) {
    this.usuario_selected = usuario;
  }

  // Seleccionar un permiso
  selectsolicitud(permiso: any) {
    this.permiso_selected = permiso;

    this.tipo_estado = '';
    this.observaciones = '';
    this.text_validation_success = null;
    this.text_validation = null;

    if (Array.isArray(permiso.estado_reporte) && permiso.estado_reporte.length > 0) {
      const yaTieneFlujo = new Set(permiso.estado_reporte.map((e: any) => e.estado_reporte));
      this.tipo_estado_select = [
        { value: 'RH', nombre: 'Procesar a Recursos Humanos' },
        { value: 'Director', nombre: 'Procesar a Dirección' },
        { value: 'Contralor', nombre: 'Procesar a Contraloría' },
        { value: 'Aprobado', nombre: 'Aprobar' },
        { value: 'Informe', nombre: 'Informar' },
        { value: 'Reportado', nombre: 'Reportar' },
      ].filter(o => !yaTieneFlujo.has(o.value)); 
    } else {

      this.tipo_estado_select = [
        { value: 'RH', nombre: 'Procesar a Recursos Humanos' },
        { value: 'Director', nombre: 'Procesar a Dirección' },
        { value: 'Contralor', nombre: 'Procesar a Contraloría' },
        { value: 'Aprobado', nombre: 'Aprobar' },
        { value: 'Informe', nombre: 'Informar' },
        { value: 'Reportado', nombre: 'Reportar' },
      ];
    }
  }

  // selección para eliminar
  selectopciones(permiso: any) {
    this.opciones_selected = permiso;
  }

  // Eliminar permiso
  deletePermiso() {
    if (!this.opciones_selected) return;
    this.PermisoServices.deletePermiso(this.opciones_selected.id_reportes_permiso).subscribe((resp: any) => {
      if (resp?.message == 200 || resp?.status === 200) {
        this.valid_success = '¡El permiso se ha eliminado correctamente!';
        this.getTableData();
      } else {
        this.valid = '¡Intente más tarde!';
      }
    });
  }

  // Estado
  getEstadoTexto(data: any): { style: string; nombre: string } {
    const estados = Array.isArray(data?.estado_reporte) ? data.estado_reporte : [];
    if (!estados.length) {
      return { style: 'status-orange', nombre: 'Pendiente' };
    }
    const ultimo = estados[estados.length - 1]?.estado_reporte;

    switch (ultimo) {
      case 'RH':
        return { style: 'status-blue', nombre: 'Recursos Humanos' };
      case 'Director':
        return { style: 'status-blue', nombre: 'Dirección' };
      case 'Contralor':
        return { style: 'status-blue', nombre: 'Contraloría' };
      case 'Aprobado':
        return { style: 'status-green', nombre: 'Aprobado' };
      case 'Informe':
        return { style: 'status-purple', nombre: 'Informe' };
      case 'Reportado':
        return { style: 'status-red', nombre: 'Reportado' };
      default:
        return { style: 'status-blue', nombre: 'Desconocido' };
    }
  }

  // Notificar al usuario
  notificarUsuario(reporte: any) {
    if (!this.observaciones) {
      this.text_validation = 'Te falta insertar observaciones';
      return;
    }

    const data = {
      id_usuario: this.user.id,
      id_rol_reporte: reporte.id_rol_reporte,
      estado_reporte: 'Informe',
      observaciones: this.observaciones || null,
    };

    this.text_validation_success = null;
    this.text_validation = null;

    this.EstadoReportesServices.storeEstado(data).subscribe((resp: any) => {
      if (resp?.message == 403) {
        this.text_validation = resp.message_text;
      } else {
        this.text_validation_success = 'Se notificó tu observación';
        this.tipo_estado = '';
        this.observaciones = '';
      }
    });
  }

  // Notificar con permisos avanzados
  notificar(reporte: any) {
    if (!this.tipo_estado) {
      this.text_validation = 'Te falta seleccionar un cambio';
      return;
    }
    if (this.tipo_estado === 'Informe' && !this.observaciones) {
      this.text_validation = 'Te falta insertar observaciones';
      return;
    }

    const data = {
      id_usuario: this.user.id,
      id_rol_reporte: reporte.id_rol_reporte,
      primer_estado: reporte.primer_estado,
      estado_reporte: this.tipo_estado,
      observaciones: this.observaciones || null,
    };

    this.text_validation_success = null;
    this.text_validation = null;

    this.EstadoReportesServices.storeEstado(data).subscribe((resp: any) => {
      if (resp?.message == 403) {
        this.text_validation = resp.message_text;
      } else {
        this.text_validation_success = 'Se guardaron tus cambios';
        this.tipo_estado = '';
        this.observaciones = '';
      }
    });
  }
}
