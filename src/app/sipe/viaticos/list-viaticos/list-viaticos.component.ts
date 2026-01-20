import { Component } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { ViaticosService } from '../service/viaticos.service';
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
  selector: 'app-list-viaticos',
  templateUrl: './list-viaticos.component.html',
  styleUrls: ['./list-viaticos.component.scss']
})
export class ListViaticosComponent {

readonly TIPO_GASTO_MAP: Record<string, string> = {
  '1': 'Ordinario',
  '2': 'Extraordinario'
};

tipoGastoLabel(v: any): string {
  if (v === null || v === undefined) return '';
  const key = String(v);
  return this.TIPO_GASTO_MAP[key] ?? key; // si no está en el mapa, dejar el valor tal cual
}

  // @ViewChild('closebutton') closebutton: any;

  //  ****** Data ForceGX para exportación*******
  exportPDF(dt: Table) {
    const data = dt.filteredValue || this.showdatetable; // usa lo filtrado o todos
    const doc = new jsPDF();
    autoTable(doc, {
      head: [['ID', 'Tipo Gasto', 'Importe', 'Usuario', 'Departamento', 'Fecha', 'Estado']],
      body: (data || []).map((c: any) => [
        c.id_reportes_gasto,
        this.tipoGastoLabel(c.tipo_gasto),
        c.importe_solicitado,
        c.nameuser,
        c.departamento,
        c.fecha_inicial,
        this.getEstadoTexto(c).nombre
      ]),
    });
    doc.save('viaticos.pdf');
  }
// exportExcel
exportExcel(dt: Table) {
  const data = dt.filteredValue || this.showdatetable;
  if (!data?.length) return;

  const rows = data.map((r: any) => ({
    ...r,
    tipo_gasto: this.tipoGastoLabel(r.tipo_gasto)
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Datos');
  const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
  saveAs(blob, 'viaticos.xlsx');
}
// exportCSV
exportCSV(dt: Table) {
  const data = dt.filteredValue || this.showdatetable;
  if (!data?.length) return;

  const rows = data.map((r: any) => ({
    ...r,
    tipo_gasto: this.tipoGastoLabel(r.tipo_gasto)
  }));

  const headers = Object.keys(rows[0]);
  const csvRows: string[] = [];
  csvRows.push(headers.join(','));

  for (const row of rows) {
    const values = headers.map(h => `"${(row[h] ?? '').toString().replace(/"/g, '""')}"`);
    csvRows.push(values.join(','));
  }
  const csvString = csvRows.join('\n');
  const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
  saveAs(blob, 'viaticos.csv');
}
  //  ****** Data ForceGX *******

  //Variable directivo
  public es_directivo = false;
  // agregar bandera que filtre de 'mis reportes' o 'reportes de area'
  public list_propios: boolean = false;

  // variables tabla con ForceGx
  datatable: any;
  public gastosList: any = [];
  dataSource!: MatTableDataSource<any>;
  public pageSize = 10;
  public showFilter = false;
  public rows = 0;

  showtableid: any = 1;

  // variables para guardar datos
  public reporte_generals: any = [];
  public reportes_all: any = [];
  public showdatetable: any = [];
  public usuarios_generals: any = [];

  // abrir modales
  public opciones_selected: any;
  public gastos_selected: any; // modal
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
    public viaticosServices: ViaticosService,
    public EstadoReportesServices: EstadoreporteService,
    public hasPermiso: HasPermisoService,
  ) {}

  ngOnInit() {
    this.user = this.viaticosServices.authservice.user;
    this.getTableData();
  }

  // Obtener datos de la tabla asi como los permisos
private getTableData(): void {
  this.gastosList = [];
  if (this.hasPermiso.hasPermiso(['listado_viatico'], this.user)) {
    this.viaticosServices.listViatico().subscribe((resp: any) => {
      this.reportes_all = resp?.gastos?.data ?? resp?.reporte?.data ?? resp?.data ?? [];
      if (this.showtableid === 3) this.statustable(3);
    });
  } else {
    this.reportes_all = [];
  }

  this.viaticosServices.listViaticoCommon(this.user.id).subscribe((resp: any) => {
    this.es_directivo = resp?.directivo ?? resp?.es_directivo ?? false;
    this.reporte_generals = resp?.gastos?.data ?? resp?.reporte?.data ?? resp?.data ?? [];

    this.pageSize = 10;
    this.rows = 10;

    this.statustable(this.showtableid);

    console.log({
      reporte_generals: this.reporte_generals,
      reportes_all: this.reportes_all
    });
  });
}

//Estado en el cual cambia la tabla (Mis reportes - reportes all - reportes por area)
public statustable(isusuario: number) {
  this.showtableid = isusuario;

  if (isusuario === 1) {
    // Mis reportes: filtrar por el usuario logueado
    this.showdatetable = (this.reporte_generals ?? []).filter(
      (item: any) => (item.id_usuario ?? item.id_user ?? item.rolreporte?.id_usuario) === this.user.id
    );
  } else if (isusuario === 2) {
    // Reportes del área
    this.showdatetable = this.reporte_generals ?? [];
  } else if (isusuario === 3) {
    // Reportes
    this.showdatetable = this.reportes_all ?? [];
  } else {
    // Valor fuera de rango
    this.showdatetable = [];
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
    this.valid_success = "Se Actualizó la tabla!";
  }

  // Selección para vista reporte
  selectUsuario(usuario: any) {
    this.usuario_selected = usuario;
  }

  // modal
  selectsolicitud(viaticos: any) {
    this.gastos_selected = viaticos;

    this.tipo_estado = "";
    this.observaciones = "";
    this.text_validation_success = false;
    this.text_validation = null;

    const tieneHistorial =
      (Array.isArray(viaticos?.estado_reporte) && viaticos.estado_reporte.length) ||
      !!viaticos?.estado;
    if (tieneHistorial) {
      this.tipo_estado_select = this.tipo_estado_select.filter(
        item => item.value !== 'Procesando'
      );
    }
  }

  selectopciones(viaticos: any) {
    this.opciones_selected = viaticos;
    this.gastos_selected = viaticos;
  }

  // conexión con el servicio
  deleteViatico() {
    if (!this.gastos_selected) return;

    this.viaticosServices.deleteViatico(this.gastos_selected.id_reportes_gasto).subscribe((resp: any) => {
      this.getTableData();

      // cerrar modal
      const modalId = `#delete_viaticos-${this.gastos_selected.id_reportes_gasto}`;
      try {
        $(modalId).modal?.('hide');
      } catch (_) {}
      $('.modal-backdrop').remove();
      $('body').removeClass('modal-open').removeAttr('style');

      this.valid_success = 'El reporte se ha eliminado correctamente!';
      this.gastos_selected = null;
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
    });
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
      if (resp.message == 403) {
        this.text_validation = resp.message_text;
      } else {
        this.text_validation_success = "Se guardaron tus cambios";
        this.tipo_estado = "";
        this.observaciones = "";
      }
    });
  }
}
