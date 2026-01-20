import { Component } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { EstadoreporteService } from '../../service/estadoreporte.service';
import { QuejasService } from '../service/quejas.service';
import { HasPermisoService } from 'src/app/shared/directives/has-permiso.service';

// Tabla / exportaciones
import { Table } from 'primeng/table';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

interface data {
  value: string;
  nombre: string;
}

@Component({
  selector: 'app-list-quejas',
  templateUrl: './list-quejas.component.html',
  styleUrls: ['./list-quejas.component.scss']
})
export class ListQuejasComponent {
  // ****** Exportaciones *******
  exportPDF(dt: Table) {
    const data = dt.filteredValue || this.showdatetable;
    const doc = new jsPDF();
    autoTable(doc, {
      head: [['ID','Nombre', 'Tipo', 'Descripción', 'Teléfono', 'Correo', 'Fecha']],
      body: data.map((r: any) => [
        r.id_reporte_queja,
        r.nameuser,
        r.tipo,
        r.descripcion,
        r.telefono,
        r.email,
        r.created_at?.split ? r.created_at.split(' ')[0] : r.created_at ?? '',
      ]),
    });
    doc.save('quejas.pdf');
  }

  exportExcel(dt: Table) {
    const data = dt.filteredValue || this.showdatetable;
    if (!data?.length) return;
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Quejas');
    const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(blob, 'quejas.xlsx');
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
    saveAs(blob, 'quejas.csv');
  }

  public es_directivo = false;
  public list_propios = false;

  datatable: any;
  public quejasList: any[] = [];
  dataSource!: MatTableDataSource<any>;
  public pageSize: number = 0;
  public showFilter = false;
  public rows = 0;

  showtableid: any = 1;

  public usuarios_generals: any[] = [];
  public reportes_all: any[] = [];
  public showdatetable: any[] = [];

  public opciones_selected: any;
  public quejas_selected: any;
  public usuario_selected: any;

  text_validation_success: string | null = null;
  text_validation: string | null = null;
  valid: any = '';
  valid_success: any = null;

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

  public user: any;

  constructor(
    public QuejasServices: QuejasService,
    public EstadoReportesServices: EstadoreporteService,
    public hasPermiso: HasPermisoService,
  ) {}

  ngOnInit() {
    this.user = this.QuejasServices.authservice.user;
    this.getTableData();
  }

  // Obtener datos de la tabla y permisos
  private getTableData(): void {
    this.quejasList = [];

    if (this.hasPermiso.hasPermiso(['listado_quejas'], this.user)) {
      this.QuejasServices.listQuejas?.().subscribe((resp: any) => {
        this.reportes_all = resp.reportes.data ?? resp.reportes ?? [];
        // console.log('reportes_all', this.reportes_all);
      });
    }

    this.QuejasServices.listQuejasCommon(this.user.id).subscribe((resp: any) => {
      this.es_directivo = !!resp?.directivo;
      this.usuarios_generals = resp.reporte.data ?? resp.reporte ?? [];
      this.pageSize = 0;
      this.rows = 10;
      this.statustable(this.showtableid);
    });
  }

  //Estado en el cual cambia la tabla (Mis reportes - reportes all- reportes por area)
  public statustable(isusuario: number) {
    if (isusuario === 1) {
      this.showdatetable = (this.usuarios_generals || []).filter((item: any) => {
        return (item.user_id && this.user?.id && item.user_id === this.user.id)
            || (item.email && this.user?.email && item.email === this.user.email)
            || (!item.user_id && !item.email);
      });
      if (!this.showdatetable.length) {
        this.showdatetable = this.usuarios_generals;
      }
      this.showtableid = 1;
    } else if (isusuario === 2) {
      // Reportes del área
      this.showdatetable = this.usuarios_generals;
      this.showtableid = 2;
    } else if (isusuario === 3) {
      // Reportes (todos)
      this.showdatetable = this.reportes_all;
      this.showtableid = 3;
    } else {
      this.showdatetable = [];
      this.showtableid = 3;
    }
  }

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

  selectsolicitud(quejas: any) {
    this.quejas_selected = quejas;

    this.tipo_estado = '';
    this.observaciones = '';
    this.text_validation_success = null;
    this.text_validation = null;

    if (Array.isArray(quejas.estado_reporte) && quejas.estado_reporte.length > 0) {
      const yaTieneFlujo = new Set(quejas.estado_reporte.map((e: any) => e.estado_reporte));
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

  selectopciones(quejas: any) {
    this.opciones_selected = quejas;
  }

  deleteQuejas() {
    if (!this.opciones_selected) return;
    this.QuejasServices.deleteQuejas(this.opciones_selected.id_reporte_queja).subscribe((resp: any) => {
      if (resp?.message == 200 || resp?.status === 200) {
        this.valid_success = '¡El registro se ha eliminado correctamente!';
        this.getTableData();
      } else {
        this.valid = '¡Intente más tarde!';
      }
    });
  }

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

  

  // Limpia selección 
  onModalHidden() {
    this.quejas_selected = null;
    this.opciones_selected = null;
    this.observaciones = '';
    this.tipo_estado = '';
    this.text_validation = null;
    this.text_validation_success = null;

    // limpieza DOM 
    document.body.classList.remove('modal-open');
    const backdrops = document.querySelectorAll('.modal-backdrop');
    backdrops.forEach(b => b.remove());
  }
}
