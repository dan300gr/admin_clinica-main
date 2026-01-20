import { Component, ViewChild } from '@angular/core';
import { EstadoreporteService } from '../../service/estadoreporte.service';
import { MatTableDataSource } from '@angular/material/table';
import { PaqueteriaService } from '../service/paqueteria.service';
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
  selector: 'app-list-paqueteria',
  templateUrl: './list-paqueteria.component.html',
  styleUrls: ['./list-paqueteria.component.scss']
})
export class ListPaqueteriaComponent {

readonly TIPO_PAQUETERIA_MAP: Record<string, string> = {
  '1': 'En Oficina',
  '2': 'En la Aduana'
};

tipopaqueteriaLabel(v: any): string {
  if (v === null || v === undefined) return '';
  const key = String(v);
  return this.TIPO_PAQUETERIA_MAP[key] ?? key; // si no está en el mapa, dejar el valor tal cual
}

  // @ViewChild('closebutton') closebutton: any;

  //  ****** Data ForceGX para exportación*******
  exportPDF(dt: Table) {
    const data = dt.filteredValue || this.showdatetable; // usa lo filtrado o todos
    const doc = new jsPDF();
    autoTable(doc, {
      head: [['ID', 'Nombre Destinatario', 'Localidad', 'Modo Entrega', 'Estado', 'Teléfono']],
      body: (data || []).map((c: any) => [
        c.id_rol_reporte,
        c.nombre_destinatario,
        c.direccion_entrega,
        this.tipopaqueteriaLabel(c.tipo_paqueteria),
        this.getEstadoTexto(c).nombre,
        c.telefono,
      ]),
    });
    doc.save('paqueteria.pdf');
  }
// exportExcel
exportExcel(dt: Table) {
  const data = dt.filteredValue || this.showdatetable;
  if (!data?.length) return;

  const rows = data.map((r: any) => ({
    ...r,
    tipo_gasto: this.tipopaqueteriaLabel(r.tipo_paqueteria)
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Datos');
  const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
  saveAs(blob, 'paqueteria.xlsx');
}
// exportCSV
exportCSV(dt: Table) {
  const data = dt.filteredValue || this.showdatetable;
  if (!data?.length) return;

  const rows = data.map((r: any) => ({
    ...r,
    tipo_gasto: this.tipopaqueteriaLabel(r.tipo_paqueteria)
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
  saveAs(blob, 'paqueteria.csv');
}
 //  ****** Data ForceGX *******

  //Variable directivo
  public es_directivo = false;
  // agregar bandera que filtre de 'mis reportes' o 'reportes de area'
  public list_propios: boolean = false;

  // variables tabla con ForceGx
  datatable: any;
  public paqueteriaList: any = [];
  dataSource!: MatTableDataSource<any>;
  public pageSize = 10;
  public showFilter = false;
  public rows = 0;

  showtableid: any = 1;

  // variables para guardar datos
  public paqueteria_generals: any = [];
  public reportes_all: any = [];
  public showdatetable: any = [];
  public usuarios_generals: any = [];

  // abrir modales
  public opciones_selected: any;
  public paqueteria_selected: any; // modal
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
    public PaqueteriaServices: PaqueteriaService,
    public EstadoReportesServices: EstadoreporteService,
    public hasPermiso: HasPermisoService,
  ) {}

  ngOnInit() {
    this.user = this.PaqueteriaServices.authservice.user; 
    this.getTableData();
  }

  // Obtener datos de la tabla asi como los permisos
private getTableData(): void {
  this.paqueteriaList = [];
  if (this.hasPermiso.hasPermiso(['listado_paqueteria'], this.user)) {
    this.PaqueteriaServices.listPaqueteria().subscribe((resp: any) => {
      this.reportes_all = resp?.reporte?.data ?? resp?.reporte?.data ?? resp?.data ?? [];
      if (this.showtableid === 3) this.statustable(3);
    });
  } else {
    this.reportes_all = [];
  }

  this.PaqueteriaServices.listPaqueteriaCommon(this.user.id).subscribe((resp: any) => {
    this.es_directivo = resp.directivo;
    this.paqueteria_generals = resp.reporte.data;

    this.pageSize = 10;
    this.rows = 10;

    this.statustable(this.showtableid);

    console.log({
      paqueteria_generals: this.paqueteria_generals,
      reportes_all: this.reportes_all
    });
  });
}

//Estado en el cual cambia la tabla (Mis reportes - reportes all - reportes por area)
public statustable(isusuario: number) {
  this.showtableid = isusuario;

  if (isusuario === 1) {
    // Mis reportes: filtrar por el usuario logueado
    this.showdatetable = (this.paqueteria_generals ?? []).filter(
      (item: any) => (item.id_usuario ?? item.id_user ?? item.rolreporte?.id_usuario) === this.user.id
    );
  } else if (isusuario === 2) {
    // Reportes del área
    this.showdatetable = this.paqueteria_generals ?? [];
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
  selectsolicitud(paqueteria: any) {
    this.paqueteria_selected = paqueteria;

    this.tipo_estado = "";
    this.observaciones = "";
    this.text_validation_success = false;
    this.text_validation = null;

    const tieneHistorial =
      (Array.isArray(paqueteria?.estado_reporte) && paqueteria.estado_reporte.length) ||
      !!paqueteria?.estado;
    if (tieneHistorial) {
      this.tipo_estado_select = this.tipo_estado_select.filter(
        item => item.value !== 'Procesando'
      );
    }
  }

  selectopciones(paqueteria: any) {
    this.opciones_selected = paqueteria;
    this.paqueteria_selected = paqueteria;
  }

// conexión con el servicio
  deletePaqueteria() {
    if (!this.paqueteria_selected) return;

    this.PaqueteriaServices.deletePaqueteria(this.paqueteria_selected.id_reportes_gasto).subscribe((resp: any) => {
      this.getTableData();

      // cerrar modal
      const modalId = `#delete_paqueteria-${this.paqueteria_selected.id_reportes_gasto}`;
      try {
        $(modalId).modal?.('hide');
      } catch (_) {}
      $('.modal-backdrop').remove();
      $('body').removeClass('modal-open').removeAttr('style');

      this.valid_success = 'El reporte se ha eliminado correctamente!';
      this.paqueteria_selected = null;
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

