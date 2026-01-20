import { Component } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { IncidenciasService } from '../service/incidencias.service';
import { HasPermisoService } from 'src/app/shared/directives/has-permiso.service';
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
  selector: 'app-list-incidencias',
  templateUrl: './list-incidencias.component.html',
  styleUrls: ['./list-incidencias.component.scss']
})
export class ListIncidenciasComponent {
  // @ViewChild('closebutton') closebutton: any;
  //  ****** Data ForceGX para exportación*******
  exportPDF(dt: Table) { 
    const data = dt.filteredValue || this.showdatetable;
    if (!data?.length) return;
    const doc = new jsPDF();
    autoTable(doc, {
      head: [['Usuario', 'Departamento', 'Fecha', 'Hora', 'Motivo', 'Estado']],
      body: data.map((c: any) => [
        c.name,
        c.departamento,
        c.fecha_incidencia,
        c.hora_incidencia,
        c.motivo_incidencia,
        this.getEstadoTexto(c).nombre
      ])
    });
    doc.save('incidencias.pdf');
  }
  exportExcel(dt: Table) { 
    const data = dt.filteredValue || this.showdatetable;
    if (!data.length) return;
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Datos');
    const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    saveAs(new Blob([buf], { type: 'application/octet-stream' }), 'incidencias.xlsx');
  }
  exportCSV(dt: Table) {
    const data = dt.filteredValue || this.showdatetable;
    if (!data?.length) return;
    const headers = Object.keys(data[0]);
    const rows: string[] = [headers.join(',')];
    for (const r of data) {
      rows.push(headers.map(h => `"${(r[h] ?? '').toString().replace(/"/g,'""')}"`).join(','));
    }
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, 'tabla.csv');
  }

  //  Estado
  public es_directivo = false;
  public list_propios = false;

  datatable: any;
  public reporteList: any = [];
  dataSource!: MatTableDataSource<any>;
  public pageSize: number = 0;
  public showFilter = false;
  public rows = 0;

  showtableid: any = 1;

  public incidencias_generals: any[] = [];
  public incidencias_all: any[] = [];
  public showdatetable: any[] = [];

  public opciones_selected: any;
  public incidencia_selected: any;
  public usuario_selected: any;

  text_validation_success: any = null;
  text_validation: any = null;

  valid: any = '';
  valid_success: any = null;

  public liga: string = '';
  public observaciones: string = '';
  public Estado_reporte: any;
  public tipo_estado: string = '';
  public tipo_estado_select: data[] = [
    { value: 'Procesando', nombre: 'Procesar' },
    { value: 'Finalizado', nombre: 'Finalizar' },
    { value: 'Informe', nombre: 'Informar' },
    { value: 'Reportado', nombre: 'Reportar' }
  ];

  public user: any;

  public fromDate: string | null = null; // YYYY-MM-DD
  public toDate: string | null = null;   // YYYY-MM-DD
  public canExportReporte = false;
  public rangeInfo: string | null = null;

  // Configuración de hora de entrada
  private OFICIAL_ENTRADA = '09:00:00';

  constructor(
    public IncidenciasServices: IncidenciasService,
    public hasPermiso: HasPermisoService
  ) {}

  ngOnInit() {
    this.user = this.IncidenciasServices.authservice?.user;
    this.getTableData();
  }

  private getTableData(): void {
    this.reporteList = [];
    if (this.hasPermiso.hasPermiso(['listado_incidencias'], this.user)) {
      this.IncidenciasServices.listIncidencia().subscribe((resp: any) => {
        console.log(resp);        
        this.incidencias_all = resp?.incidencias?.data ?? [];
      });
    }
    this.IncidenciasServices.listIncidenciaCommon(this.user.id).subscribe((resp: any) => {
      this.es_directivo = resp?.directivo ?? false;
      this.incidencias_generals = resp?.incidencias?.data ?? [];

      this.pageSize = 0;
      this.rows = 10;
      this.statustable(this.showtableid);

      this.onRangeChange();
    });
  }

  public statustable(isusuario: number) {
    if (isusuario === 1) {
      const currentUserId = this.user?.id ?? null;
      const currentUserName = (this.user?.name ?? '').toString().trim().toLowerCase();

      this.showdatetable = this.incidencias_generals.filter((item: any) => {
        const itemUserId = item?.id_usuario ?? item?.dactilar?.users?.id ?? item?.user_id ?? null;
        if (itemUserId && currentUserId && itemUserId === currentUserId) return true;

        const itemName = (item?.name ?? item?.dactilar?.users?.name ?? '').toString().trim().toLowerCase();
        if (itemName && currentUserName && itemName === currentUserName) return true;
        if (itemName && currentUserName && itemName.includes(currentUserName)) return true;

        return false;
      });
      this.showtableid = 1;
    } else if (isusuario === 2) {
      this.showdatetable = this.incidencias_generals;
      this.showtableid = 2;
    } else if (isusuario === 3) {
      this.showdatetable = this.incidencias_all;
      this.showtableid = 3;
    } else {
      this.showdatetable = [];
      this.showtableid = 3;
    }
    this.onRangeChange();
  }

  disabled() {
    this.text_validation_success = null;
    this.text_validation = null;
    this.valid_success = null;
    this.valid = null;
  }

  actualizartabla() {
    this.getTableData();
    this.valid_success = '¡Se Actualizó la tabla!';
  }

  selectUsuario(usuario: any) { this.usuario_selected = usuario; }

  selectsolicitud(incidencia: any) {
    this.incidencia_selected = incidencia;
    this.text_validation_success = false;
    this.text_validation = null;
  }

  getEstadoTexto(data: any): { style: string; nombre: string } {
    const estado = data?.estado_incidencia ?? 'Pendiente';
    switch (estado) {
      case 'En revisión':     return { style: 'status-blue',   nombre: 'En revisión' };
      case 'Justificada':     return { style: 'status-green',  nombre: 'Justificada' };
      case 'No justificada':  return { style: 'status-red',    nombre: 'No justificada' };
      case 'Cerrada':         return { style: 'status-purple', nombre: 'Cerrada' };
      case 'Pendiente':
      default:                return { style: 'status-orange', nombre: 'Pendiente' };
    }
  }

  //LÓGICA de registros cuyo motivo sea ENTRADA 

  onRangeChange() {
    this.valid = null;
    this.valid_success = null;
    this.rangeInfo = null;

    if (!this.fromDate || !this.toDate) { this.canExportReporte = false; return; }

    const start = new Date(this.fromDate + 'T00:00:00');
    const end   = new Date(this.toDate   + 'T23:59:59');

    if (isNaN(start.getTime()) || isNaN(end.getTime()) || start > end) {
      this.valid = 'Rango de fechas inválido';
      this.canExportReporte = false;
      return;
    }

    const msPerDay = 24 * 60 * 60 * 1000;
    const diffDays = Math.floor((end.getTime() - start.getTime()) / msPerDay) + 1;
    this.rangeInfo = `Rango seleccionado: ${this.fromDate} a ${this.toDate} (${diffDays} día${diffDays > 1 ? 's' : ''})`;

    const rows = this._getRowsInRange(this.showdatetable, start, end);
    // Filtrar únicamente motivos de entrada y que resulten en atraso > 0
    const detalle = this._buildSoloEntradasTardes(rows);
    this.canExportReporte = detalle.length > 0;
    if (!this.canExportReporte) this.valid = 'No hay entradas con tardanza en el rango seleccionado';
  }

  private _getRowsInRange(rows: any[], start: Date, end: Date): any[] {
    if (!Array.isArray(rows)) return [];
    return rows.filter((r: any) => {
      const f = (r?.fecha_incidencia || '').toString();
      if (!f) return false;
      const datePart = f.includes(' ') ? f.split(' ')[0] : f;
      const d = new Date(datePart + 'T00:00:00');
      if (isNaN(d.getTime())) return false;
      return d >= start && d <= end;
    });
  }

  private _esMotivoEntrada(motivo: any): boolean {
    if (!motivo) return false;
    const s = motivo.toString().normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
    // "entrada"
    return s.includes('entrada');
  }

  private _fixHora(h: string | null | undefined): string | null {
    if (!h) return null;
    let s = h.toString().trim();
    if (!/^\d{2}:\d{2}(:\d{2})?$/.test(s)) return null;
    if (s.length === 5) s = `${s}:00`;
    return s;
  }

  private _minutosTarde(fechaISO: string, entrada: string, oficial: string): number {
    const dIn = new Date(`${fechaISO}T${entrada}`);
    const dOf = new Date(`${fechaISO}T${oficial}`);
    if (isNaN(dIn.getTime()) || isNaN(dOf.getTime())) return 0;
    const diff = dIn.getTime() - dOf.getTime();
    if (diff <= 0) return 0;
    return Math.round(diff / (1000 * 60));
  }

  /** solo registros que tengan motivo entrada */

  private _buildSoloEntradasTardes(rows: any[]): Array<{
    usuario: string;
    departamento: string;
    fecha: string;
    entrada: string;
    minutos_tarde: number;
  }> {
    const out: Array<{ usuario: string; departamento: string; fecha: string; entrada: string; minutos_tarde: number; }> = [];

    for (const r of rows) {
      if (!this._esMotivoEntrada(r?.motivo_incidencia)) continue;

      const usuario = r?.name ?? r?.dactilar?.users?.name ?? '—';
      const departamento = r?.departamento ?? r?.dactilar?.users?.departamento ?? '—';

      const fechaStr = (r?.fecha_incidencia || '').toString();
      const fecha = fechaStr.includes(' ') ? fechaStr.split(' ')[0] : fechaStr;

      const hEntrada = this._fixHora(r?.hora_entrada) ?? this._fixHora(r?.hora_incidencia);
      if (!fecha || !hEntrada) continue;

      const minutos = this._minutosTarde(fecha, hEntrada, this._fixHora(this.OFICIAL_ENTRADA)!);
      if (minutos <= 0) continue; // solo atrasos

      out.push({
        usuario,
        departamento,
        fecha,
        entrada: hEntrada,
        minutos_tarde: minutos
      });
    }

    // ordenar por usuario y fecha
    out.sort((a, b) => (a.usuario !== b.usuario ? a.usuario.localeCompare(b.usuario) : a.fecha.localeCompare(b.fecha)));
    return out;
  }

  // Exportación tabla PDF (Usuario, Depto, Fecha, Entrada, Minutos Tarde)
  exportTardanzasSoloEntradaPDF() {
    if (!this.fromDate || !this.toDate) return;

    const start = new Date(this.fromDate + 'T00:00:00');
    const end   = new Date(this.toDate   + 'T23:59:59');
    const rows = this._getRowsInRange(this.showdatetable, start, end);
    const detalle = this._buildSoloEntradasTardes(rows);

    if (!detalle.length) {
      this.valid = 'No hay incidencias con el rango seleccionado';
      return;
    }

    const doc = new jsPDF();
    autoTable(doc, {
      head: [['Usuario', 'Departamento', 'Fecha', 'Entrada', 'Minutos tarde']],
      body: detalle.map(d => [d.usuario, d.departamento, d.fecha, d.entrada, d.minutos_tarde]),
      styles: { fontSize: 10 },
      headStyles: { fontStyle: 'bold' },
      margin: { top: 10 }
    });

    doc.save(`reporte_ingreso_${this.fromDate}_a_${this.toDate}.pdf`);
    this.valid_success = 'Reporte generado';
  }
}
