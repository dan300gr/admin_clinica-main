import { Component, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { DiligenciasService } from '../service/diligencias.service';
import { EstadoreporteService } from '../../service/estadoreporte.service';
import { HasPermisoService } from 'src/app/shared/directives/has-permiso.service';


// importaciones para la tabla
import { Table } from 'primeng/table';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';


declare var bootstrap: any;

interface data {
  value: string;
  nombre: string;
  disabled: boolean;
}


declare var $: any;
@Component({
  selector: 'app-list-diligencias',
  templateUrl: './list-diligencias.component.html',
  styleUrls: ['./list-diligencias.component.scss']
})
export class ListDiligenciasComponent {


  public showdatetable: any = [];


  // rutas y mapas
  center: google.maps.LatLngLiteral = { lat: 19.0453806, lng: -98.1892779 };
  zoom = 12;
  display!: google.maps.LatLngLiteral;

  origin: google.maps.LatLngLiteral | null = null;
  destination: google.maps.LatLngLiteral | null = null;
  marcadores: { lat: number; lng: number }[] = []; // se compone de origin y destination
  rutas: { puntoA: any, puntoB: any, results: any }[] = []; // se compone de marcadores
  // rutas: any[][] = [];
  directionsResults: google.maps.DirectionsResult | null = null;

  markerOptions: google.maps.MarkerOptions = {
    draggable: false,
  };

  routeInfo: {
    results: any,
    coordStart: any,
    coordEnd: any,
    distance: string,
    duration: string,
    start: string,
    end: string
  }[] = [];

  routeOptions: google.maps.DirectionsRendererOptions = {
    draggable: false,
    suppressMarkers: true,
  }

  i: number = 0;
  // rutas y mapas 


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


  // @ViewChild('closebutton') closebutton: any;
  // variable directivo
  public es_directivo = false;
  // agregar bandera que filtre de 'mis reportes' o 'reportes de area'
  public list_propios: boolean = false;
  // variables tabla con ForceGx
  public diligenciasList: any = [];
  datatable: any;
  public reporteList: any = [];
  dataSource!: MatTableDataSource<any>;
  public pageSize: number = 0;
  public showFilter = false;
  public rows = 0;

  public diligencias_generals: any = [];
  public diligencia_selected: any;

  // varuables estado procesando
  public Estado_reporte: any;
  public observaciones: string = '';
  public tipo_estado: string = "";
  public tipo_estado_select: data[] = [
    // { value: '1', nombre: 'Pendiente' },
  ];
  public disabled_estado: string = "";
  // usuario sesion
  public user: any;
  public password: string = "";
  // mensajes del servicio de la api 
  text_validation_success: any = null;
  text_validation: any = null;

  valid: any = '';
  valid_success: any = null;

  // estado del reporte
  estados_reporte: any = [];
  estados_subreporte: any = [];

  showtableid: any = 1;

  public reportes_all: any = [];


  constructor(
    public DiligenciasServices: DiligenciasService,
    public EstadoReportesServices: EstadoreporteService,
    public hasPermiso: HasPermisoService,
    // private cdRef: ChangeDetectorRef
  ) {

  }

  ngOnInit() {
    this.user = this.DiligenciasServices.authservice.user;
    this.getTableData();
  }

  // Obtener datos de la tabla asi como los permisos
  private getTableData(): void {
    this.diligenciasList = [];
    // this.serialNumberArray = [];

    if (this.hasPermiso.hasPermiso(['listado_diligencias'], this.user)) {
      this.DiligenciasServices.listDiligencia().subscribe((resp: any) => {
        console.log(resp);
        this.reportes_all = resp.reporte.data;

      })
    }

    this.DiligenciasServices.listDiligenciaCommon(this.user.id).subscribe((resp: any) => {
      this.es_directivo = resp.directivo;
      // this.totalData = resp.reporte.data.length;
      this.diligencias_generals = resp.reporte.data;
      // this.getTableDataGeneral();
      // this.showdatetable = resp.reporte.data;
      this.pageSize = 0;
      this.rows = 10;
      this.statustable(this.showtableid);
      console.log(resp);
      // console.log(this.showdatetable);
    })
  }

  public statustable(isusuario: number) {
    if (isusuario === 1) {
      // solo los que coincidan con el usuario logueado
      this.showdatetable = this.diligencias_generals.filter(
        (item: any) => item.id_user === this.user.id
      );
      this.showtableid = 1;
    } else if (isusuario === 2) {
      // mostrar todos los de reporte_generals
      this.showdatetable = this.diligencias_generals;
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


  deleteDiligencia() {
    this.DiligenciasServices.deleteDiligencia(this.diligencia_selected.id_reporte_diligencia).subscribe((resp: any) => {
      console.log(resp);
      this.diligencia_selected = null;
      this.actualizartabla();
    });
  }


  public searchData(value: any): void {
    this.dataSource.filter = value.trim().toLowerCase();
    this.diligenciasList = this.dataSource.filteredData;
  }

  public sortData(sort: any) {
    const data = this.diligenciasList.slice();

    if (!sort.active || sort.direction === '') {
      this.diligenciasList = data;
    } else {
      this.diligenciasList = data.sort((a: any, b: any) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const aValue = (a as any)[sort.active];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const bValue = (b as any)[sort.active];
        return (aValue < bValue ? -1 : 1) * (sort.direction === 'asc' ? 1 : -1);
      });
    }
  }


  // estados y roles 
  selectsolicitud(diligencia: any) {
    this.diligencia_selected = diligencia;

    console.log(this.user);

    this.estados_reporte = [];
    this.estados_subreporte = [];

    this.tipo_estado = "";
    this.observaciones = "";
    this.routeInfo = [];
    this.rutas = [];
    this.text_validation_success = false;
    this.text_validation = null;
    // true significa desactivado
    var contralor = true;
    var finanzas = true;
    var aprobado = true;
    var director = false;
    var informe = false;
    var reportar = false;


    var it = 0;
    var marca: { orig: any, dest: any };
    // var rutas = this.diligencia_selected.coord_rutas?.split("|");
    var rutas = this.diligencia_selected.rutas;
    this.estados_subreporte = this.diligencia_selected.estado_reporte?.filter((item: any) => item.subproceso);
    console.log(this.estados_subreporte);

    rutas.forEach((marcador: any, i: number) => { // recorre las rutas
      // Parsear el JSON si viene como string
      const dataRuta = JSON.parse(marcador.data_ruta);
      // this.directionsResults = dataRuta;

      const leg = dataRuta.routes[0].legs[0];

      console.log(dataRuta);
      console.log(leg);

      this.rutas.push({ puntoA: leg.start_location, puntoB: leg.end_location, results: dataRuta });
      this.routeInfo?.push({
        results: dataRuta,
        coordStart: leg.start_location,
        coordEnd: leg.end_location,
        distance: leg.distance?.text || '',
        duration: leg.duration?.text || '',
        start: leg.start_address || '',
        end: leg.end_address || '',
      });

      const esUltimo = i === rutas.length - 1;

      if (esUltimo) {
        this.origin = leg.start_location;
        this.destination = leg.end_location;
        this.directionsResults = dataRuta;
        this.zoom = 52;
      }

    });


    if (this.diligencia_selected.estado_reporte.length != 0) { // determina si han habido cambios de estado, o sea si eso es mayor que 0 items
      this.diligencia_selected.estado_reporte.forEach((item: any) => {
        if (!item.subproceso) {

          this.estados_reporte.push(item);

          switch (item.estado_reporte) {
            case 'Finanzas':
              finanzas = true;
              director = true;
              aprobado = false;
              break;
            case 'Director':
              director = true;
              finanzas = false;
              aprobado = false;
              informe = false;
              reportar = false;
              break;
            case 'Aprobado':
              aprobado = true;
              finanzas = true;
              director = true;
              informe = true;
              reportar = true;
              break;
            case 'Reportado':
              aprobado = true;
              finanzas = true;
              director = true;
              informe = true;
              reportar = true;
              break;

            default:


              break;
          }
        }
      })
    }


    // permision
    if (this.hasPermiso.hasPermiso(['directivo_diligencia'], this.user)) {
      this.tipo_estado_select = [
        { value: 'Director', nombre: 'Procesar a finanzas', disabled: director },
        { value: 'Informe', nombre: 'Informar', disabled: informe },
        { value: 'Reportado', nombre: 'Reportar', disabled: aprobado },
      ];
    }

    if (this.hasPermiso.hasPermiso(['procesar_diligencia'], this.user)) {
      this.tipo_estado_select = [
        { value: 'Finanzas', nombre: 'Procesar a contraloria', disabled: finanzas },
        { value: 'Aprobar', nombre: 'Aprobar', disabled: aprobado },
        { value: 'Informe', nombre: 'Informar', disabled: informe },
        { value: 'Reportado', nombre: 'Reportar', disabled: aprobado },
      ];
    }

    if (this.hasPermiso.hasPermiso(['contralor_diligencia'], this.user)) {
      this.tipo_estado_select = [
        // { value: '1', nombre: 'Pendiente' },
        // { value: 'Contralor', nombre: 'Procesar contraloria' },
        { value: 'Aprobado', nombre: 'Aprobar', disabled: aprobado },
        { value: 'Informe', nombre: 'Informar', disabled: informe },
        { value: 'Reportado', nombre: 'Reportar', disabled: aprobado },
      ];
    }

    if (this.hasPermiso.hasPermiso(['Super-Admin'], this.user)) {
      this.tipo_estado_select = [
        { value: 'Aprobado', nombre: 'Aprobar', disabled: aprobado },
        { value: 'Finanzas', nombre: 'Procesar a finanzas', disabled: director },
        { value: 'Contralor', nombre: 'Procesar a contraloria', disabled: finanzas },
        { value: 'Informe', nombre: 'Informar', disabled: informe },
        { value: 'Reportado', nombre: 'Reportar', disabled: reportar },
      ];
    }


    // this.estados_reporte.push(item);
    // this.calculateRoute();
  }

  selectDiligencia(diligencia: any) {
    this.diligencia_selected = diligencia;
  }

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

  save() {
    this.diligencia_selected = null;
    // this.closebutton.nativeElement.click();
  }

  getEstadoTexto(data: any): { style: string, nombre: string } {

    // console.log(data);
    let estadosreporte: any = [];

    if (data.estado_reporte.length === 0) {
      return {
        style: 'status-orange', nombre: 'Pendiente'
      };
    }

    data.estado_reporte.forEach((item: any) => {
      if (!item.subproceso) {
        estadosreporte.push(item);
      }
    })

    // console.log(estadosreporte);

    if (estadosreporte.length === 0) {
      return {
        style: 'status-orange', nombre: 'Pendiente'
      };
    }
    // Procesando
    // Aprobado
    // Informe
    // Reportado
    // Inicio (inicio recorido)
    // Fin (Finalizo recorido)

    switch (estadosreporte[estadosreporte.length - 1].estado_reporte) {
      // case 'Contralor':
      //   return {
      //     style: 'status-blue', nombre: 'Contralor'
      //   };
      case 'Finanzas':
        return {
          style: 'status-blue', nombre: 'Contralor'
        };
      case 'Procesando':
        return {
          style: 'status-blue', nombre: 'Procesando'
        };
      case 'Director':
        return {
          style: 'status-blue', nombre: 'Finanzas'
        };
      case 'Aprobado':
        return {
          style: 'status-green', nombre: 'Aprobado'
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

  modificarRuta(i: number) {
    console.log(i);
    this.origin = this.rutas[i].puntoA;
    this.destination = this.rutas[i].puntoB;
    this.directionsResults = this.rutas[i].results;
    // this.i = i;
    console.log(this.directionsResults);
    // this.estados_reporte = [];
    // this.estados_subreporte = [];

    if (this.diligencia_selected.estado_reporte.length != 0) { // determina si han habido cambios de estado, o sea si eso es mayor que 0 items
      this.diligencia_selected.estado_reporte.forEach((item: any) => {
        if (item.subproceso) {
          const idRuta = item.subproceso; // item.observaciones.split(this.diligencia_selected.rolreporte.created_at);
          // if (i == idRuta) {
          //   // this.estados_reporte.idru = idRuta;
          //   this.estados_subreporte.push(item);
          //   // console.log(idRuta);
          //   // console.log(this.estados_reporte);
          // }
        }
      });
    }

  }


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

    // console.log(data);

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
      this.text_validation = 'Aun no se inserta la contraseña';
      return;
    }

    let data = {
      id_usuario: this.user.id,
      id_rol_reporte: reporte.id_rol_reporte,
      estado_reporte: this.tipo_estado,
      // subproceso: null,
      observaciones: this.observaciones ? this.observaciones : null,
    };

    console.log(data);

    this.text_validation_success = false;
    this.text_validation = null;

    let permision = {
      password: this.password,
    }

    this.EstadoReportesServices.allow(permision).subscribe((resp: any) => {
      // console.log(resp);

      if (resp.message == 403) {
        this.valid = resp.message_text;
        return;
      } else {
        if (!resp.permit) {
          this.valid = ' La contraseña es incorrecta';
          return;
        }

        this.EstadoReportesServices.storeEstado(data).subscribe((resp: any) => {
          console.log(resp);

          if (resp.message == 403) {
            this.valid = resp.message_text;
          } else {
            this.valid_success = "Se guardaron tus cambios";

            this.tipo_estado = "";
            this.observaciones = "";
            this.password = "";

            this.closeModalFunc();
          }
        })
      }

    })

  }

  public closeModal = false;



  public closeModalFunc() {
    this.closeModal = !this.closeModal;
    const modal2El = document.getElementById('ver_solicitud');
    if (modal2El) {
      const modal2 = new bootstrap.Modal(modal2El); // sin opciones
      modal2.show();
    }
  }

}