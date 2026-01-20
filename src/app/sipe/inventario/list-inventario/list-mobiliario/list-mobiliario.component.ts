import { Component } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { ListInventarioService } from '../service/list-inventario.service';
import { HasPermisoService } from 'src/app/shared/directives/has-permiso.service';
import { EstadoreporteService } from 'src/app/sipe/service/estadoreporte.service';
import { routes } from 'src/app/shared/routes/routes';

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
  selector: 'app-list-mobiliario',
  templateUrl: './list-mobiliario.component.html',
  styleUrls: ['./list-mobiliario.component.scss']
})

export class ListMobiliarioComponent {
  public routes = routes;
  //  Exportaciones
  exportPDF(dt: Table) {
    const data = dt.filteredValue || this.showdatetable;
    if (!data?.length) return;

    const doc = new jsPDF();
    autoTable(doc, {
      head: [['ID', 'Mobilario', 'Modelo', 'Fecha', 'Bodega', 'Usuario', 'Estado']],
      body: data.map((r: any) => {
        const estado = this.getEstadoTexto(r).nombre || '';
        return [
          r.id_inventario ?? r.id ?? '',
          r.articulo_nombre ?? r.nombre_articulo ?? '',
          r.modelo_mobiliario ?? r.modelo ?? '',
          r.fecha_final ?? r.fecha ?? '',
          r.nombre_bodega ?? r.bodega ?? '',
          r.username ?? r.nameuser ?? r.usuario ?? '',
          this.getEstadoTexto(r).nombre
        ];
      }),
    });
    doc.save('mobilario.pdf');
  }

  exportExcel(dt: Table) {
    const data = dt.filteredValue || this.showdatetable;
    if (!data?.length) return;

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Datos');
    const excelBuffer: any = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(blob, 'mobiliario.xlsx');
  }

  exportCSV(dt: Table) {
    const data = dt.filteredValue || this.showdatetable;
    if (!data?.length) return;

    const headers = Object.keys(data[0] || {});
    const csvRows: string[] = [];
    csvRows.push(headers.join(','));
    for (const row of data) {
      const values = headers.map(h => `"${row[h] ?? ''}"`);
      csvRows.push(values.join(','));
    }
    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, 'mobiliario.csv');
  }

  // Variable directivo
  public es_directivo = false;
  // bandera de vista
  public list_propios = false;

  datatable: any;
  public inventarioList: any = [];
  dataSource!: MatTableDataSource<any>;
  public pageSize = 0;
  public showFilter = false;
  public rows = 0;

  public inventario_generals: any[] = [];
  public showdatetable: any[] = [];

  // Modal
  public opciones_selected: any;
  public inventario_selected: any;
  public mobiliario_selected: any;

  // Mensajes UI
  text_validation_success: string | null = null;
  text_validation: string | null = null;
  valid: any = '';
  valid_success: any = null;

  // Campos de notificación
  public liga = '';
  public observaciones = '';
  public Estado_reporte: any;
  public tipo_estado = '';
  public tipo_estado_select: data[] = [
    { value: 'Procesando', nombre: 'Procesar' },
    { value: 'Finalizado', nombre: 'Finalizar' },
    { value: 'Informe',    nombre: 'Informar' },
    { value: 'Reportado',  nombre: 'Reportar' },
  ];

  public user: any;

  constructor(
    public InventarioServices: ListInventarioService,
    public hasPermiso: HasPermisoService,
    public EstadoReportesServices: EstadoreporteService,
  ) {}

  ngOnInit() {
    this.user = this.InventarioServices.authservice.user;
    this.getTableData();
  }

  private getTableData(): void {
    this.InventarioServices.listMobiliario().subscribe((resp: any) => {
      const lista = resp?.mobiliario?.data ?? resp?.inventario?.data ?? resp?.data ?? [];
      this.inventario_generals = lista;

      this.showdatetable = this.inventario_generals;
      this.rows = 10;
      this.pageSize = 0;

      this.dataSource = new MatTableDataSource<any>(this.showdatetable);
      console.log(resp?.mobiliario?.data || resp?.data);
    });
  }

  //  Utilidades UI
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

  // Selecciones
  selectUsuario(usuario: any) {
    this.inventario_selected = usuario;
  }
  selectInventario(inventario: any) {
    this.inventario_selected = inventario;
  }
  selectmobiliario(mobiliario: any) {
    this.mobiliario_selected = mobiliario;
    this.tipo_estado = '';
    this.observaciones = '';
    this.text_validation_success = null;
    this.text_validation = null;

    const historial = Array.isArray(mobiliario?.estado_reporte) ? mobiliario.estado_reporte : [];
    this.tipo_estado_select = [
      { value: 'Procesando', nombre: 'Procesar' },
      { value: 'Finalizado', nombre: 'Finalizar' },
      { value: 'Informe',    nombre: 'Informar' },
      { value: 'Reportado',  nombre: 'Reportar' },
    ];
    if (historial.length) {
      this.tipo_estado_select = this.tipo_estado_select.filter(o => o.value !== 'Procesando');
    }
  }
  selectopciones(row: any) {
    this.opciones_selected = row;
  }

  // Eliminar
  deleteUsuario() {
    if (!this.opciones_selected) return;
    this.InventarioServices.deleteMobiliario(this.opciones_selected.id_inventario).subscribe((resp: any) => {
      if (resp?.message == 200 || resp?.status === 200) {
        this.valid_success = '¡El mobiliario se ha eliminado correctamente!';
        this.getTableData();
      } else {
        this.valid = '¡Intente más tarde!';
      }
    });
  }


//Estado
  getEstadoTexto(data: any): { style: string; nombre: string } {
    const historial = Array.isArray(data?.estado_reporte) ? data.estado_reporte : [];
    if (!historial.length) return { style: 'status-orange', nombre: 'Pendiente' };

    const last = historial[historial.length - 1];
    const lastState = last?.estado_reporte ?? last;

    switch (lastState) {
      case 'Procesando': return { style: 'status-blue',  nombre: 'Procesando' };
      case 'Finalizado': return { style: 'status-green', nombre: 'Finalizado' };
      case 'Informe':    return { style: 'status-purple',nombre: 'Informe' };
      case 'Reportado':  return { style: 'status-red',   nombre: 'Reportado' };
      default:           return { style: 'status-blue',  nombre: String(lastState || 'Desconocido') };
    }
  }

  // Notificaciones
  notificarUsuario(registro: any) {
    if (!this.observaciones) {
      this.text_validation = 'Te falta insertar observaciones';
      return;
    }

    const data = {
      id_usuario: this.user?.id,
      id_rol_reporte: registro?.id_rol_reporte,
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

  notificar(registro: any) {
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
      id_rol_reporte: registro?.id_rol_reporte,
      primer_estado: registro?.primer_estado,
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
