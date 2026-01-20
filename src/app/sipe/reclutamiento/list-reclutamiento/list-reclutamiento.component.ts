import { Component } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { ReclutamientoService } from '../service/reclutamiento.service';
import { EstadoreporteService } from '../../service/estadoreporte.service';
import { HasPermisoService } from 'src/app/shared/directives/has-permiso.service';

// Tabla / exportaciones
import { Table } from 'primeng/table';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

declare var bootstrap: any;
declare var $: any;

interface data {
  value: string;
  nombre: string;
  disabled: boolean;
}

@Component({
  selector: 'app-list-reclutamiento',
  templateUrl: './list-reclutamiento.component.html',
  styleUrls: ['./list-reclutamiento.component.scss']
})
export class ListReclutamientoComponent {

  // ****** Exportación ******
  exportPDF(dt: Table) {
    const data = dt.filteredValue || this.showdatetable;
    const doc = new jsPDF();
    autoTable(doc, {
      head: [['ID','Solicitante', 'Puesto', 'Tipo', 'Estado']],
      body: data.map((c: any) => [
        c.id_reporte_reclutamiento || '',
        c.nameuser || '',
        c.nombre_puesto || '',
        c.tipo_puesto || '',
        this.getEstadoTexto(c).nombre
      ]),
    });
    doc.save('reclutamiento.pdf');
  }
  exportExcel(dt: Table) {
    const data = dt.filteredValue || this.showdatetable;
    if (!data.length) return;
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Datos');
    const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(blob, 'reclutamiento.xlsx');
  }
  exportCSV(dt: Table) {
    const data = dt.filteredValue || this.showdatetable;
    if (!data.length) return;
    const headers = Object.keys(data[0]);
    const csvRows: string[] = [];
    csvRows.push(headers.join(','));
    for (const row of data) {
      const values = headers.map(h => `"${row[h] ?? ''}"`);
      csvRows.push(values.join(','));
    }
    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, 'reclutamiento.csv');
  }

  // ===== Estado/UI =====
  public es_directivo = false;
  public list_propios = false;

  datatable: any;
  public reclutamientoList: any = [];
  dataSource!: MatTableDataSource<any>;
  public pageSize: number = 0;
  public showFilter = false;
  public rows = 0;

  showtableid: any = 1;

  // datasets
  public reporte_generals: any[] = [];
  public reportes_all: any[] = [];
  public showdatetable: any[] = [];

  // modales / selections
  public opciones_selected: any;
  public reclutamiento_selected: any;
  public usuario_selected: any;

  // mensajes
  text_validation_success: any = null;
  text_validation: any = null;
  valid: any = '';
  valid_success: any = null;

  // formulario estados
  public observaciones: string = '';
  public password: string = '';

  // timeline / estados
  public Estado_reporte: any;
  public tipo_estado: string = "";
  public tipo_estado_select: data[] = [];
  public estados_reporte: any[] = [];
  public estados_subreporte: any[] = [];

  // usuario sesión
  public user: any;

  constructor(
    public ReclutamientoServices: ReclutamientoService,
    public EstadoReportesServices: EstadoreporteService,
    public hasPermiso: HasPermisoService,
  ) {}

  ngOnInit() {
    this.user = this.ReclutamientoServices.authservice.user;
    this.getTableData();
  }

  // ===== Carga datos =====
  private getTableData(): void {
    this.reclutamientoList = [];

    if (this.hasPermiso.hasPermiso(['listado_reclutamiento'], this.user)) {
      this.ReclutamientoServices.listReclutamiento().subscribe((resp: any) => {
        this.reportes_all = resp.reclutamiento.data;
      })
    }

    this.ReclutamientoServices.listReclutamientoCommon(this.user.id).subscribe((resp: any) => {
      this.es_directivo = resp.directivo;
      this.reporte_generals = resp.reclutamiento.data;
      this.pageSize = 0;
      this.rows = 10;
      this.statustable(this.showtableid);
    })
  }

  // Estado en el cual cambia la tabla (Mis reportes - Todos los reportes - Reportes por Área)
  public statustable(isusuario: number) {
    if (isusuario === 1) {
    this.showdatetable = this.reporte_generals.filter(
    (item: any) => item.id_usuario === this.user.id
    );
      this.showtableid = 1;
    } else if (isusuario === 2) {
      this.showdatetable = this.reporte_generals;
      this.showtableid = 2;
    } else if (isusuario === 3) {
      this.showdatetable = this.reportes_all;
      this.showtableid = 3;
    } else {
      this.showdatetable = [];
      this.showtableid = 3;
    }
  }

  // ********* util **********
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

  selectUsuario(usuario: any) {
    this.usuario_selected = usuario;
  }

  // Refrescar datos y reseleccionar registro
  private refreshAfterChange(reporteId: any, hardReload: boolean = false) {
    this.getTableData();

    setTimeout(() => {
      const pool = this.showdatetable || [];
      const updated = pool.find((r: any) =>
        (r?.id_reporte_reclutamiento ?? r?.id) === reporteId
      );
      if (updated) this.selectsolicitud(updated);
    }, 400);

    if (hardReload) {
      setTimeout(() => window.location.reload(), 800);
    }
  }

  // Seleccionar reporte
  selectsolicitud(reclutamiento: any) {
    this.reclutamiento_selected = reclutamiento;

    this.estados_reporte = [];
    this.estados_subreporte = [];

    this.tipo_estado = "";
    this.observaciones = "";
    this.text_validation_success = false;
    this.text_validation = null;

    const historial: any[] = Array.isArray(this.reclutamiento_selected?.estado_reporte)
      ? this.reclutamiento_selected.estado_reporte
      : [];

    this.estados_subreporte = historial.filter((i: any) => i.subproceso);
    this.estados_reporte    = historial.filter((i: any) => !i.subproceso);

    // Revisar si ya pasó por RH o Contralor
    let rhYaSeleccionado = false;
    let contralorYaSeleccionado = false;

    this.estados_reporte.forEach((item: any) => {
      if (item.estado_reporte === 'Recursos Humanos') rhYaSeleccionado = true;
      if (item.estado_reporte === 'Contralor')        contralorYaSeleccionado = true;
    });

    // Orden
    const ordenBase = [
      { value: 'Recursos Humanos', nombre: 'Procesar a Recursos Humanos' },
      { value: 'Contralor',        nombre: 'Procesar a Contralor' },
      { value: 'Informe',          nombre: 'Informar' },
      { value: 'Reportado',        nombre: 'Reportar' },
    ] as const;

    // Reglas de habilitación
    const withDisabled = ordenBase.map(opt => {
      if (opt.value === 'Recursos Humanos') {
        return { ...opt, disabled: rhYaSeleccionado };
      }
      if (opt.value === 'Contralor') {
        return { ...opt, disabled: contralorYaSeleccionado || !rhYaSeleccionado };
      }
      // Informar / Reportar
      return { ...opt, disabled: false };
    });

    // Filtrar por PERMISOS pero manteniendo el ORDEN
    const puedeDirectivo = this.hasPermiso.hasPermiso(['directivo_vacante'], this.user);
    const puedeProcesar  = this.hasPermiso.hasPermiso(['procesar_vacante'], this.user);
    const puedeContralor = this.hasPermiso.hasPermiso(['contralor_vacante'], this.user);
    const esSuper        = this.hasPermiso.hasPermiso(['Super-Admin'], this.user);

    const visibles = withDisabled.filter(opt => {
      if (esSuper) return true;

      if (puedeDirectivo) {
        // Directivo: RH, Informar, Reportar
        return ['Recursos Humanos', 'Informe', 'Reportado'].includes(opt.value);
      }
      if (puedeProcesar) {
        // Procesar: Contralor, Informar, Reportar
        return ['Contralor', 'Informe', 'Reportado'].includes(opt.value);
      }
      if (puedeContralor) {
        // Contralor: Informar y Reportar
        return ['Informe', 'Reportado'].includes(opt.value);
      }
      return ['Informe'].includes(opt.value);
    });

    this.tipo_estado_select = visibles.map(v => ({ ...v }));
  }

  selectopciones(reclutamiento: any) {
    this.opciones_selected = reclutamiento;
  }

  deleteReclutamiento() {
    const id = this.opciones_selected?.id_reporte_reclutamiento;
    if (!id) return;

    this.ReclutamientoServices.deleteReclutamiento(id).subscribe((resp: any) => {
      if (resp?.message == 200) {
        this.valid_success = 'El reporte se ha eliminado correctamente!';
        this.getTableData();
      } else {
        this.valid = '¡Intente más tarde!';
      }
    }, _ => this.valid = '¡Intente más tarde!');
  }

  // Estado
  getEstadoTexto(data: any): { style: string; nombre: string } {
    const historial = Array.isArray(data?.estado_reporte) ? data.estado_reporte : [];
    if (!historial.length) return { style: 'status-orange', nombre: 'Pendiente' };

    const last = historial.filter((i: any) => !i.subproceso).slice(-1)[0] || historial.slice(-1)[0];
    const estado = last?.estado_reporte ?? last;

    switch (estado) {
      case 'Recursos Humanos': return { style: 'status-blue',   nombre: 'Recursos Humanos' };
      case 'Contralor':        return { style: 'status-blue',   nombre: 'Contralor' };
      case 'Aprobado':         return { style: 'status-green',  nombre: 'Aprobado' };
      case 'Informe':          return { style: 'status-purple', nombre: 'Informe' };
      case 'Reportado':        return { style: 'status-red',    nombre: 'Reportado' };
      default:                 return { style: 'status-blue',   nombre: String(estado || 'Desconocido') };
    }
  }

  // Notificaciones
  notificarUsuario(reporte: any) {
    if (!this.observaciones) {
      this.text_validation = 'Te falta insertar observaciones';
      return;
    }

    const data = {
      id_usuario: this.user.id,
      id_rol_reporte: reporte?.id_rol_reporte,
      estado_reporte: 'Informe',
      observaciones: this.observaciones || null,
    };

    this.text_validation_success = false;
    this.text_validation = null;

    this.EstadoReportesServices.storeEstado(data).subscribe(
      (resp: any) => {
        if (resp?.message == 403) {
          this.text_validation = resp?.message_text;
        } else {
          this.text_validation_success = 'Se notificó tu observación';
          this.tipo_estado = '';
          this.observaciones = '';

          // Refrescar datos y reseleccionar
          this.refreshAfterChange(reporte?.id_reporte_reclutamiento);
        }
      },
      _ => this.text_validation = 'Error al notificar'
    );
  }

  notificar(reporte: any) {
    if (!this.tipo_estado) {
      this.text_validation = 'Te falta seleccionar un cambio';
      return;
    }
    if (this.tipo_estado === 'Informe' && !this.observaciones) {
      this.text_validation = 'Te falta insertar observaciones';
      return;
    }
    if (!this.password) {
      this.text_validation = 'Aún no se inserta la contraseña';
      return;
    }

    const data = {
      id_usuario: this.user.id,
      id_rol_reporte: reporte?.id_rol_reporte,
      estado_reporte: this.tipo_estado,
      observaciones: this.observaciones || null,
    };

    this.text_validation_success = false;
    this.text_validation = null;

    const permision = { password: this.password };

    this.EstadoReportesServices.allow(permision).subscribe((resp: any) => {
      if (resp?.message == 403) {
        this.text_validation = resp?.message_text;
        return;
      }
      if (!resp?.permit) {
        this.text_validation = 'La contraseña es incorrecta';
        return;
      }

      this.EstadoReportesServices.storeEstado(data).subscribe(
        (resp2: any) => {
          if (resp2?.message == 403) {
            this.text_validation = resp2?.message_text;
          } else {
            this.text_validation_success = 'Se guardaron tus cambios';
            this.tipo_estado = '';
            this.observaciones = '';
            this.password = '';

            this.refreshAfterChange(reporte?.id_reporte_reclutamiento);
          }
        },
        _ => this.text_validation = 'Error al guardar cambios'
      );
    });
  }

  public closeModal = false;
  public closeModalFunc() {
    this.closeModal = !this.closeModal;
    const modal2El = document.getElementById('ver_solicitud');
    if (modal2El) {
      const modal2 = new bootstrap.Modal(modal2El);
      modal2.show();
    }
  }
}
