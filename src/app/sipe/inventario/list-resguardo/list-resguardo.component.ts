import { Component } from '@angular/core';
import { InsumosService } from '../../insumos/service/insumos.service';
import { MatSelectChange } from '@angular/material/select';
import { MatTableDataSource } from '@angular/material/table';
import { EstadoreporteService } from '../../service/estadoreporte.service';
import { ListInventarioService } from '../list-inventario/service/list-inventario.service';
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
  selector: 'app-list-resguardo',
  templateUrl: './list-resguardo.component.html',
  styleUrls: ['./list-resguardo.component.scss']
})
export class ListResguardoComponent {
  // ****** Data ForceGX para exportación *******
  exportPDF(dt: Table) {
    const data = dt.filteredValue || this.showdatetable;
    if (!data?.length) return;
    const doc = new jsPDF();
    autoTable(doc, {
      head: [['ID Inventario','Archivo','Estado']],
      body: data.map((r: any) => [
        r.id_inventario ?? '',
        r.titulo_archivo ?? '',
        this.getEstadoTexto(r).nombre
      ]),
    });
    doc.save('resguardo.pdf');
  }

  exportExcel(dt: Table) {
    const data = dt.filteredValue || this.showdatetable;
    if (!data?.length) return;
    const rows = data.map((r: any) => ({
      id_inventario : r.id_inventario ?? '',
      titulo_archivo: r.titulo_archivo ?? '',
      estado        : this.getEstadoTexto(r).nombre,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Resguardo');
    const excelBuffer: any = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(blob, 'resguardo.xlsx');
  }

  exportCSV(dt: Table) {
    const data = dt.filteredValue || this.showdatetable;
    if (!data?.length) return;
    const rows = data.map((r: any) => ({
      id_inventario : r.id_inventario ?? '',
      titulo_archivo: r.titulo_archivo ?? '',
      estado        : this.getEstadoTexto(r).nombre,
    }));
    const headers = Object.keys(rows[0] || {});
    const csvRows: string[] = [];
    csvRows.push(headers.join(','));
    for (const row of rows) {
      const values = headers.map(h => `"${(row as any)[h] ?? ''}"`);
      csvRows.push(values.join(','));
    }
    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, 'resguardo.csv');
  }
  // ****** Data ForceGX *******

  // ===== Registro (form) =====
  public selectedId: number = 0;
  public observacion: string = '';
  public archivo_config: any[] = [];
  public fecha_inicial: string = '';
  public hora_inicial: string = '';
  public hora_final: string = '';
  public id_usuario: string = '';
  public valid_form_success: string | null = null;
  public valid_form: boolean | null = null;

  // Flags
  public es_directivo = false;
  public list_propios = false;

  // tabla
  datatable: any;
  public resguardoList: any[] = [];
  dataSource!: MatTableDataSource<any>;
  public pageSize: number = 0;
  public showFilter = false;
  public rows = 0;

  showtableid: any = 1;

  // datasets
  public usuarios_generals: any[] = []; // Common (mis reportes / área)
  public reportes_all: any[] = [];      // Todos (listaAchivo)
  public showdatetable: any[] = [];     // lo que pinta p-table

  // selección / modales
  public opciones_selected: any;
  public resguardo_selected: any;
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
    { value: 'Procesando', nombre: 'Procesar' },
    { value: 'Finalizado', nombre: 'Finalizar' },
    { value: 'Informe',    nombre: 'Informar' },
    { value: 'Reportado',  nombre: 'Reportar' },
  ];

  // usuario sesión
  public user: any;

  constructor(
    public ExtraccionServices: InsumosService,              // Common (por usuario/área) y save/delete solicitud
    public EstadoReportesServices: EstadoreporteService,
    public InventarioServices: ListInventarioService,       // Listado general (archivo.data)
    public hasPermiso: HasPermisoService,
  ) {
    // Inicializa user y fechas
    this.user = this.InventarioServices?.authservice?.user ?? JSON.parse(localStorage.getItem('user') || 'null');
    this.id_usuario = this.user?.id ?? '';

    const now = new Date();
    this.fecha_inicial = now.toISOString().slice(0, 10); // yyyy-mm-dd
    this.hora_inicial = now.toTimeString().slice(0, 5);  // hh:mm
    this.hora_final   = now.toTimeString().slice(0, 5);  // hh:mm
  }

  ngOnInit() {
    this.config();       // llena el <mat-select> con archivos
    this.getTableData(); // llena los 3 datasets y aplica tab activo
  }

  // Opciones para el select (catálogo de archivos)
  config() {
    this.InventarioServices.listaAchivo().subscribe((resp: any) => {
      this.archivo_config = resp?.archivo?.data ?? [];
    });
  }

// Obtener datos de la tabla y permisos
private getTableData(): void {
  this.resguardoList = [];

  if (this.hasPermiso.hasPermiso(['listado_resguardo'], this.user)) {
    this.InventarioServices.listaAchivo?.().subscribe((resp: any) => {
      this.reportes_all = resp.archivo?.data ?? resp.archivo?.data ?? resp.data ?? [];
      console.log(resp.archivo?.data ?? resp.archivo?.data ?? resp.data);
    });
  }
  // Common
  this.ExtraccionServices.listExtraccionCommon(this.user.id).subscribe((resp: any) => {
    this.es_directivo = resp.directivo;
    this.usuarios_generals = resp.archivo?.data ?? resp.archivo ?? [];

    // this.showdatetable = this.usuarios_generals;
    this.pageSize = 0;
    this.rows = 10;
    this.statustable(this.showtableid);
    console.log(resp.archivo?.data ?? resp.archivo);
  });
}

// Estado en el cual cambia la tabla (Mis reportes - reportes all - reportes por área)
public statustable(isusuario: number) {
  if (isusuario === 1) {
    // solo los que coincidan con el usuario logueado
    this.showdatetable = this.usuarios_generals.filter(
      (item: any) => item.id_usuario === this.user.id
    );
    this.showtableid = 1;
  } else if (isusuario === 2) {
    // mostrar todos los de usuarios_generals (área)
    this.showdatetable = this.usuarios_generals;
    this.showtableid = 2;
  } else if (isusuario === 3) {
    // mostrar todos los de reportes_all (listaAchivo)
    this.showdatetable = this.reportes_all;
  } else {
    // en caso de que manden otro número, lo dejamos vacío
    this.showdatetable = [];
    this.showtableid = 3;
  }
}

  // UI utils
  disabled() {
    this.valid_form_success = null;
    this.text_validation = null;
    this.text_validation_success = null;
    this.valid_success = null;
    this.valid = null;
  }
  actualizartabla() {
    this.getTableData();
    this.valid_success = '¡Se actualizó la tabla!';
  }

  // Selección / acciones
  selectUsuario(usuario: any) { this.usuario_selected = usuario; }
  selectopciones(row: any) { this.opciones_selected = row; }

  selectsolicitud(resguardo: any) {
    this.resguardo_selected = resguardo;
    this.tipo_estado = '';
    this.observaciones = '';
    this.text_validation_success = null;
    this.text_validation = null;

    const flujo = Array.isArray(resguardo?.estado_reporte) ? resguardo.estado_reporte : [];
    this.tipo_estado_select = [
      { value: 'Procesando', nombre: 'Procesar' },
      { value: 'Finalizado', nombre: 'Finalizar' },
      { value: 'Informe',    nombre: 'Informar' },
      { value: 'Reportado',  nombre: 'Reportar' },
    ];
    if (flujo.length) {
      this.tipo_estado_select = this.tipo_estado_select.filter(o => o.value !== 'Procesando');
    }
  }

  // Eliminar solicitud (si aplica en tu flujo)
  deletePermiso() {
    if (!this.opciones_selected) return;
    this.ExtraccionServices
      .deleteExtraccion(this.opciones_selected.id_reporte_extraccion ?? this.opciones_selected.id_reporte_resguardo)
      .subscribe((resp: any) => {
        if (resp?.message == 200 || resp?.status === 200) {
          this.valid_success = '¡El resguardo se ha eliminado correctamente!';
          this.getTableData();
        } else {
          this.valid = '¡Intente más tarde!';
        }
      });
  }

  // Estado
  getEstadoTexto(data: any): { style: string; nombre: string } {
    const estados = Array.isArray(data?.estado_reporte) ? data.estado_reporte : [];
    if (estados.length) {
      const ultimo = estados[estados.length - 1]?.estado_reporte;
      switch (ultimo) {
        case 'Procesando': return { style: 'status-blue',  nombre: 'Procesando' };
        case 'Finalizado': return { style: 'status-green', nombre: 'Finalizado' };
        case 'Informe':    return { style: 'status-purple',nombre: 'Informe' };
        case 'Reportado':  return { style: 'status-red',   nombre: 'Reportado' };
        default:           return { style: 'status-blue',  nombre: 'Desconocido' };
      }
    }
    // Fallback numérico (estado_rol_reporte)
    const num = (data?.estado_rol_reporte ?? '').toString();
    switch (num) {
      case '1': return { style: 'status-orange', nombre: 'Pendiente' };
      case '2': return { style: 'status-blue',   nombre: 'Procesando' };
      case '3': return { style: 'status-green',  nombre: 'Finalizado' };
      case '4': return { style: 'status-purple', nombre: 'Informe' };
      case '5': return { style: 'status-red',    nombre: 'Reportado' };
      default:  return { style: 'status-blue',   nombre: 'Desconocido' };
    }
  }

  // ===== Registro (save) =====
  save() {
    const formdata = new FormData();
    formdata.append('insumo_id', this.selectedId + '');
    formdata.append('observacion', this.observacion || '');
    formdata.append('cantidad', '1');
    formdata.append('fecha_inicial', this.fecha_inicial || '');
    formdata.append('hora_inicial', this.hora_inicial || '');
    formdata.append('hora_final', this.hora_final || '');
    formdata.append('id_usuario', this.id_usuario);

    this.text_validation = null;
    this.valid_form = null;

    this.ExtraccionServices.storeExtraccion(formdata).subscribe((resp: any) => {
      if (resp?.message == 403) {
        this.text_validation = resp?.message_text ?? 'Ocurrió un error al registrar';
        this.valid_form = true;
        return;
      }
      this.valid_form_success = 'Se guardó con éxito la solicitud de resguardo';

      // reset form
      this.observacion = '';
      this.selectedId = 0;
      const now = new Date();
      this.fecha_inicial = now.toISOString().slice(0, 10);
      this.hora_inicial = now.toTimeString().slice(0, 5);
      this.hora_final   = now.toTimeString().slice(0, 5);

      // refrescar tabla
      this.actualizartabla();
    });
  }

  onInsumoSelected(event: MatSelectChange) {
    this.selectedId = event.value;
  }

  // Notificaciones
  notificarUsuario(reporte: any) {
    if (!this.observaciones) {
      this.text_validation = 'Te falta insertar observaciones';
      return;
    }
    const data = {
      id_usuario: this.user?.id,
      id_rol_reporte: reporte?.id_rol_reporte,
      estado_reporte: 'Informe',
      observaciones: this.observaciones || null,
    };
    this.text_validation_success = null;
    this.text_validation = null;
    this.EstadoReportesServices.storeEstado(data).subscribe((resp: any) => {
      if (resp?.message == 403) {
        this.text_validation = resp?.message_text;
      } else {
        this.text_validation_success = 'Se notificó tu observación';
        this.tipo_estado = '';
        this.observaciones = '';
      }
    }, _ => this.text_validation = 'Error al notificar');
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
    if (this.tipo_estado === 'Finalizado' && !this.observaciones) {
      this.text_validation = 'Te falta insertar liga';
      return;
    }
    const data = {
      id_usuario: this.user?.id,
      id_rol_reporte: reporte?.id_rol_reporte,
      primer_estado: reporte?.primer_estado,
      estado_reporte: this.tipo_estado,
      observaciones: this.observaciones || null,
    };
    this.text_validation_success = null;
    this.text_validation = null;
    this.EstadoReportesServices.storeEstado(data).subscribe((resp: any) => {
      if (resp?.message == 403) {
        this.text_validation = resp?.message_text;
      } else {
        this.text_validation_success = 'Se guardaron tus cambios';
        this.tipo_estado = '';
        this.observaciones = '';
      }
    }, _ => this.text_validation = 'Error al guardar cambios');
  }
}
