import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import dayGridPlugin from '@fullcalendar/daygrid';
import { SalaService } from '../service/sala.service';
import { MatTableDataSource } from '@angular/material/table';
import { FormControl } from '@angular/forms';
import { Observable } from 'rxjs';
import { map, startWith, debounceTime } from 'rxjs/operators';
import { EstadoreporteService } from '../../service/estadoreporte.service';
import { HasPermisoService } from 'src/app/shared/directives/has-permiso.service';

declare var $: any;

interface data {
  value: string;
  nombre: string;
}

@Component({
  selector: 'app-add-sala',
  templateUrl: './add-sala.component.html',
  styleUrls: ['./add-sala.component.scss']
})
export class AddSalaComponent {
  @Input() es_hijo: boolean = false;
  @Input() datos_reporte_sala: { fecha: string, hora: string } = { fecha: '', hora: '' };
  @Output() id_reporte_sala = new EventEmitter<string>();

  options: any;
  text_validation_success: any = null;
  text_validation: any = null;

  // rol reporte
  public USER: any = localStorage.getItem("user");
  public user: any;
  public id_usuario: string = "";
  public estado_reporte: string = "1";
  public tipo_rol_reporte: string = "sala";

  // privilegio
  public esPrivilegiado: boolean = false;

  // fecha_reporte
  public fecha_inicial: any = ""; // puede ser Date o string desde el datepicker
  public hora_inicial: string = "";
  public hora_final: string = "";
  public fecha_completa_inicial: string = "";
  public fecha_completa_final: string = "";

  // reporte sala
  public motivo_sala: string = "";
  public reunion_virtual: string = "";
  public ubicacion_sala: string = "";
  public empresa: string = "";
  public material_requerido: string = "";

  public salaList: any = [];

  ubicacion_sala_select: data[] = [
    { value: '1', nombre: 'Sala de cristal' },
    { value: '2', nombre: 'Sala anexa' },
    // Roof se inyecta dinámicamente si esPrivilegiado
  ];

  empresa_select: data[] = [
    { value: '1', nombre: 'HWorkPlace' },
    { value: '2', nombre: 'iafwb' },
  ];

  private readonly _currentDate = new Date();
  readonly minDate = new Date(this._currentDate.getFullYear(), this._currentDate.getMonth(), this._currentDate.getDate());
  readonly maxDate = new Date(this._currentDate.getFullYear(), this._currentDate.getMonth() + 1, this._currentDate.getDate() + 15);

  /** INSUMOS INFINITOS */
  public insumosFront: string[] = [];
  public insumos: string[] = [];
  public insumosCantidad: any[] = [];
  public selectedIdi: string = "";
  public selectedId: string = "";
  public insumos_config: any[] = [];
  max = 0;
  cargandoEmpresa = true;

  public sala_selected: any; //modal
  public tipo_estado: string = "";
  public observaciones: string = '';
  public liga_conferencia: string = '';

  public tipo_estado_select: data[] = [
    { value: 'Liga', nombre: 'Subir liga' },
    { value: 'Informe', nombre: 'Informar' },
    { value: 'Reportado', nombre: 'Reportar' },
  ];
  valid_form: boolean = false;

  /** INVOLUCRADOS INFINITOS */
  public involucradosFront: string[] = [''];
  public involucrados: string[] = [];
  public involucradosEnviar: string[] = [];
  public selectedUser: any;

  control: FormControl[] = [new FormControl()];
  filcountries$!: Observable<{ id: number, name: string, app_paterno: string, app_materno: string, puesto: string }[]>;
  public usuarios: any = [];
  public usuariosarray: string[] = [];

  constructor(
    public salaService: SalaService,
    public EstadoReportesServices: EstadoreporteService,
    public hasPermiso: HasPermisoService,
  ) {}

  ngOnInit(): void {
    let USER = localStorage.getItem("user");
    this.user = JSON.parse(USER ? USER : '');
    this.id_usuario = this.user.id;

    // calcula privilegio en front para que coincida con el backend
    this.esPrivilegiado = this.computePrivilegio();
    if (this.esPrivilegiado) {
      this.ubicacion_sala_select.push({ value: '3', nombre: 'Roof garden' });
    }

    this.getData();

    this.options = {
      plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
      initialDate: new Date(),
      locale: 'es',
      headerToolbar: { left: 'prev,next today', center: 'title', right: 'dayGridMonth,timeGridWeek,timeGridDay' },
      buttonText: { today: 'Hoy', month: 'Mes', week: 'Semana', day: 'Día', list: 'Agenda' },
      eventOverlap: true,
      initialView: 'dayGridMonth',
      editable: false,
      selectable: true,
      selectMirror: true,
      dayMaxEvents: true,
    };
    this.getTableData();
    this.config();

    this.filcountries$ = this.control[0].valueChanges.pipe(
      debounceTime(500),
      startWith(''),
      map(val => this._filter(val))
    );
  }

  private computePrivilegio(): boolean {
    try {
      const roles = (this.user?.roles || []).map((r: any) => (r?.name || '').toLowerCase());
      const byRoles = roles.some((n: string) =>
        n.includes('director') || n.includes('responsable') || n.includes('admin')
      );
      const byPerm = this.hasPermiso.hasPermiso(['responsable_area','director','admin','Super-Admin'], this.user);
      const byFlag = !!this.user?.es_directivo;
      return byRoles || byPerm || byFlag;
    } catch {
      return false;
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    const currentValue = changes['datos_reporte_sala']?.currentValue;
    if (currentValue) {
      this.fecha_inicial = currentValue.fecha;
      this.hora_inicial = currentValue.hora;
    }
  }

  config() {
    this.salaService.listConfig().subscribe((resp: any) => {
      this.usuarios = resp.usuarios.data;
      this.usuarios.forEach((item: any) => {
        this.usuariosarray.push(item.id + ' ' + item.name + ' ' + item.app_paterno + ' ' + item.app_materno + ' ' + item.puesto);
      });
      this.insumos_config = resp.insumos;
      this.cargandoEmpresa = false;
    }, _ => {
      this.cargandoEmpresa = false;
    });
  }

  /********************** INVOLUCRADOS INFINITOS *************************/
  removeInvolucrado(i: number) {
    this.involucradosFront.splice(i, 1);
    this.involucrados.splice(i, 1);
    this.control.splice(i, 1);
    setTimeout(() => {
      this.involucrados = this.involucradoEnPantalla();
      this.involucrados.unshift("");
      this.selectedId = 'g';
    }, 100);
  }

  addInvolucradoFront(_i: number) {
    if (this.selectedId || this.involucradosFront.length == 0) {
      this.involucradosFront = this.involucradoEnPantalla();
      this.involucradosFront.unshift("");
      this.control.push(new FormControl());
      this.selectedId = '';
    }
  }

  onOptionSelected(event: any) {
    this.selectedUser = event.option.value;
    this.selectedId = event.option.value[0];
    this.involucrados.push((this.selectedId).toString())
    this.involucrados = this.involucradoEnPantalla();
    this.involucrados.unshift("");
  }

  private _filter(val: string): { id: number, name: string, app_paterno: string, app_materno: string, puesto: string }[] {
    const formatval = (val || '').toLowerCase();
    return this.usuarios.filter((u: any) =>
      (u.name || '').toLowerCase().indexOf(formatval) === 0 ||
      (u.app_paterno || '').toLowerCase().indexOf(formatval) === 0 ||
      (u.app_materno || '').toLowerCase().indexOf(formatval) === 0 ||
      (u.puesto || '').toLowerCase().indexOf(formatval) === 0
    );
  }

  /************************* INSUMOS INFINITOS *************************/
  addInsumoFront(i: number) {
    if ((this.insumos[i] && this.insumosCantidad[i] > 0) || this.insumosFront.length == 0) {
      this.insumosFront.push(this.insumos[i]);
    }
  }

  removeInsumo(i: number) {
    this.insumosFront.splice(i, 1);
    this.insumos.splice(i, 1);
    this.insumosCantidad.splice(i, 1);
    this.selectedIdi = 'g';
  }

  onInsumoSelected(event: any, i: number) {
    this.insumos[i] = event.target.value;
    this.max = this.insumos_config[parseInt(this.insumos[i])].cantidad;
  }

  involucradoEnPantalla(): any[] {
    const listInvolucrados: any[] = [];
    const involucradosElements = document.getElementsByClassName('involucrados');
    Array.from(involucradosElements).forEach((element: any) => {
      if (element.value != "") listInvolucrados.push(element.value);
    });
    return listInvolucrados;
  }

  private getData(): void {
    this.salaList = [];
    this.salaService.listSala().subscribe((resp: any) => {
      this.salaList = resp.sala.data.map((sala: any) => ({
        id: sala.id_reporte_sala,
        title: sala.motivo_sala + ' (' + this.getSala(sala.tipo_sala) + ')',
        start: sala.fecha_inicial,
        end: sala.fecha_final,
        color: this.getColor(sala.tipo_sala),
      }));
      this.options.events = this.salaList;
    });
  }

  getColor(tipo: string): string {
    switch (tipo) {
      case '1': return '#1E90FF';
      case '2': return '#FFA500';
      case '3': return '#32CD32';
      default: return '#000000';
    }
  }

  getSala(tipo: string): string {
    switch (tipo) {
      case '1': return 'Cristal';
      case '2': return 'Normal';
      case '3': return 'Roof';
      default: return 'Na';
    }
  }

  // ===== Helpers fechas =====
  private toSqlDateTimeLocal(dateStr: any, hhmm: string): string {
    const d = new Date(dateStr);
    const [hh, mm] = (hhmm || '00:00').split(':').map((n: any) => parseInt(n, 10));
    d.setHours(hh || 0, mm || 0, 0, 0);
    const pad = (n: number) => n.toString().padStart(2, '0');
    const y = d.getFullYear();
    const m = pad(d.getMonth() + 1);
    const day = pad(d.getDate());
    const h = pad(d.getHours());
    const min = pad(d.getMinutes());
    return `${y}-${m}-${day} ${h}:${min}:00`;
  }

  validarInsumos(formdata: any) {
    const minLength = Math.min(this.insumosCantidad.length, this.insumos.length);
    let x: { insumo_id: string, cantidad: number }[] = [];
    for (let i = 0; i < minLength; i++) {
      if (this.insumos[i] && this.insumosCantidad[i] > 0) {
        x.push({
          insumo_id: this.insumos_config[parseInt(this.insumos[i])].id_reporte_resguardo,
          cantidad: this.insumosCantidad[i]
        });
      }
    }
    formdata.append('insumos', JSON.stringify(x));
  }

  // === Guardado sin validación de cruces en front; solo backend ===
  save() {
    this.disabled();

    // construir fechas en formato SQL local
    if (this.fecha_inicial && this.hora_inicial) {
      this.fecha_completa_inicial = this.toSqlDateTimeLocal(this.fecha_inicial, this.hora_inicial);
    } else {
      this.fecha_completa_inicial = '';
    }
    if (this.fecha_inicial && this.hora_final) {
      this.fecha_completa_final = this.toSqlDateTimeLocal(this.fecha_inicial, this.hora_final);
    } else {
      this.fecha_completa_final = '';
    }
    this.involucradosEnviar = this.involucradoEnPantalla();

    const formdata = new FormData();
    formdata.append("fecha_inicial", this.fecha_completa_inicial);
    formdata.append("fecha_final",   this.fecha_completa_final);
    formdata.append("hora_inicial",  this.hora_inicial || '');
    formdata.append("hora_final",    this.hora_final   || '');
    formdata.append("tipo_rol_reporte", this.tipo_rol_reporte);
    formdata.append("estado_rol_reporte", this.estado_reporte);
    formdata.append("id_usuario", this.id_usuario);
    formdata.append("tipo_sala", this.ubicacion_sala);
    formdata.append("motivo_sala", this.motivo_sala);
    formdata.append("empresa", this.empresa || '');
    formdata.append("material_requerido", this.material_requerido || '');
    formdata.append("involucrados", this.involucradosEnviar.join(","));
    if (this.reunion_virtual) formdata.append("reunion_virtual", this.reunion_virtual);

    // incluye insumos (aunque sea vacío)
    this.validarInsumos(formdata);

    // Valida SOLO los obligatorios
    const requiredKeys = [
      "fecha_inicial", "fecha_final",
      "hora_inicial", "hora_final",
      "tipo_sala", "motivo_sala", "id_usuario"
    ];
    if (this.reunion_virtual) { requiredKeys.push("empresa"); }

    const missing = requiredKeys.filter(k => !(formdata.get(k) || '').toString().trim());
    if (missing.length) {
      this.text_validation = "Faltan campos obligatorios.";
      return;
    }

    this.text_validation = null;
    this.text_validation_success = null;

    this.salaService.storeSala(formdata).subscribe((resp: any) => {
      if (this.es_hijo && resp?.id_reporte_sala) {
        this.id_reporte_sala.emit(resp.id_reporte_sala);
      }

      if (resp?.message == 403 || resp?.message == 409 || resp?.message == 422) {
        this.text_validation = resp?.message_text || "No se pudo guardar.";
        return;
      }

      if (resp?.message == 200) {
        this.text_validation_success = "Se guardó con éxito la reunión!";
        this.getData(); // refresca calendario
        // limpia campos principales
        this.ubicacion_sala = "";
        this.motivo_sala = "";
        this.fecha_inicial = "";
        this.hora_inicial = "";
        this.hora_final = "";
        this.empresa = "";
        this.reunion_virtual = "";
        this.material_requerido = "";
        this.insumosFront = [];
        this.insumos = [];
        this.insumosCantidad = [];
      } else {
        this.text_validation = "No se pudo guardar.";
      }
    }, (err) => {
      this.text_validation = err?.error?.message_text || err?.error?.error || "Error al guardar.";
    });
  }

  filtrarFechas = (fecha: Date | null): boolean => {
    const day = (fecha || new Date()).getDay();
    return day !== 0 && day !== 6;
  };

  disabled() {
    this.text_validation_success = null;
    this.text_validation = null;
  }

  validarHora() {
    if (!this.hora_inicial) return;
    const [horas, minutos] = this.hora_inicial.split(':').map(Number);
    if (horas < 9 || horas > 18 || (horas === 18 && (minutos ?? 0) > 0)) {
      this.text_validation = 'Por favor, selecciona una hora entre las 9:00 y las 18:00.';
      this.hora_inicial = '';
    }
  }

  public citas_id_List: any = [];
  dataSource!: MatTableDataSource<any>;

  public showFilter = false;
  public searchDataValue = '';
  public lastIndex = 0;
  public pageSize = 10;
  public totalData = 0;
  public skip = 0;
  public limit: number = this.pageSize;
  public pageIndex = 0;
  public serialNumberArray: Array<number> = [];
  public currentPage = 1;
  public pageNumberArray: Array<number> = [];
  public pageSelection: Array<any> = [];
  public totalPages = 0;

  public cita_generals: any = [];
  public cita_selected: any;

  private getTableData(): void {
    this.citas_id_List = [];
    this.serialNumberArray = [];
    this.salaService.listcitasbyid(this.id_usuario).subscribe((resp: any) => {
      this.totalData = resp.length;
      this.cita_generals = resp.data;
      this.getTableDataGeneral();
      this.dataSource = new MatTableDataSource<any>(this.citas_id_List);
      this.calculateTotalPages(this.totalData, this.pageSize);
    });
  }

  getTableDataGeneral() {
    this.citas_id_List = [];
    this.serialNumberArray = [];
    this.cita_generals.map((res: any, index: number) => {
      const serialNumber = index + 1;
      if (index >= this.skip && serialNumber <= this.limit) {
        this.citas_id_List.push(res);
        this.serialNumberArray.push(serialNumber);
      }
    });
  };

  selectSala(sala: any) { this.cita_selected = sala; }

  deleteSala() {
    this.salaService.deleteSala(this.cita_selected.id_reporte_sala).subscribe((_resp: any) => {
      let INDEX = this.citas_id_List.findIndex((item: any) => item.id_reporte_sala == this.cita_selected.id_reporte_sala);
      if (INDEX != -1) {
        this.citas_id_List.splice(INDEX, 1);
        $('#delete_sala').hide();
        $("#delete_sala").removeClass("show");
        $(".modal-backdrop").remove();
        $("body").removeClass();
        $("body").removeAttr("style");
        this.cita_selected = null;
      }
    });
  }

  public searchData(value: any): void {
    this.dataSource.filter = value.trim().toLowerCase();
    this.citas_id_List = this.dataSource.filteredData;
  }

  public sortData(sort: any) {
    const data = this.citas_id_List.slice();
    if (!sort.active || sort.direction === '') {
      this.citas_id_List = data;
    } else {
      this.citas_id_List = data.sort((a: any, b: any) => {
        const aValue = (a as any)[sort.active];
        const bValue = (b as any)[sort.active];
        return (aValue < bValue ? -1 : 1) * (sort.direction === 'asc' ? 1 : -1);
      });
    }
  }

  public getMoreData(event: string): void {
    if (event == 'next') {
      this.currentPage++;
      this.pageIndex = this.currentPage - 1;
      this.limit += this.pageSize;
      this.skip = this.pageSize * this.pageIndex;
      this.getTableDataGeneral();
    } else if (event == 'previous') {
      this.currentPage--;
      this.pageIndex = this.currentPage - 1;
      this.limit -= this.pageSize;
      this.skip = this.pageSize * this.pageIndex;
      this.getTableDataGeneral();
    }
  }

  public moveToPage(pageNumber: number): void {
    this.currentPage = pageNumber;
    this.skip = this.pageSelection[pageNumber - 1].skip;
    this.limit = this.pageSelection[pageNumber - 1].limit;
    if (pageNumber > this.currentPage) {
      this.pageIndex = pageNumber - 1;
    } else if (pageNumber < this.currentPage) {
      this.pageIndex = this.currentPage + 1;
    }
    this.getTableDataGeneral();
  }

  public PageSize(): void {
    this.pageSelection = [];
    this.limit = this.pageSize;
    this.skip = 0;
    this.currentPage = 1;
    this.searchDataValue = '';
    this.getTableDataGeneral();
  }

  private calculateTotalPages(totalData: number, pageSize: number): void {
    this.pageNumberArray = [];
    this.totalPages = totalData / pageSize;
    if (this.totalPages % 1 != 0) this.totalPages = Math.trunc(this.totalPages + 1);
    for (var i = 1; i <= this.totalPages; i++) {
      const limit = pageSize * i;
      const skip = limit - pageSize;
      this.pageNumberArray.push(i);
      this.pageSelection.push({ skip: skip, limit: limit });
    }
  }

  selectsolicitud(sala: any) {
    this.sala_selected = sala;
    this.observaciones = "";
    this.text_validation_success = false;
    this.text_validation = null;

    if (sala.estado_reporte.length != 0) {
      this.tipo_estado_select = this.tipo_estado_select.filter(item => item.value !== 'Procesando');
    }
  }

  getEstadoTexto(data: any): { style: string, nombre: string } {
    if (data.estado_reporte.length === 0) {
      return { style: 'status-orange', nombre: 'Pendiente' };
    }
    switch (data.estado_reporte[data.estado_reporte.length - 1].estado_reporte) {
      case 'Procesando': return { style: 'status-blue', nombre: 'Procesando' };
      case 'Finalizado': return { style: 'status-green', nombre: 'Finalizado' };
      case 'Informe': return { style: 'status-purple', nombre: 'Informe' };
      case 'Reportado': return { style: 'status-red', nombre: 'Reportado' };
      default: return { style: 'status-blue', nombre: 'Desconocido' };
    }
  }

  copyreunion(liga: any) {
    navigator.clipboard.writeText(liga).catch(err => console.error('Error al copiar: ', err));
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
}
