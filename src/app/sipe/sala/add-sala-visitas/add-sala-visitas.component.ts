import { Component, EventEmitter, Input, Output, SimpleChanges, ViewChild } from '@angular/core';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import dayGridPlugin from '@fullcalendar/daygrid';
import { SalaService } from '../service/sala.service';
import { MatTableDataSource } from '@angular/material/table';
import { FormControl } from '@angular/forms';
import { Observable } from 'rxjs';
import { map, startWith, debounceTime } from 'rxjs/operators';
import { EstadoreporteService } from '../../service/estadoreporte.service';
import { AddVisitasComponent } from '../add-visitas/add-visitas.component';
import { HasPermisoService } from 'src/app/shared/directives/has-permiso.service';


declare var $: any;

interface data {
  value: string;
  nombre: string;
  // disabled: boolean;
}


@Component({
  selector: 'app-add-sala-v',
  templateUrl: './add-sala-visitas.component.html',
  styleUrls: ['./add-sala-visitas.component.scss']
})
export class AddSalaVisitasComponent {
  @ViewChild(AddVisitasComponent, {static: false}) addSalaComponent!: AddVisitasComponent;
  solicito_sala = false;
  public datos_reporte_sala: {
    id_reporte_sala: string,
    fecha: string,
    hora: string
  } = { id_reporte_sala: '', fecha: '', hora: '' };

  options: any;
  text_validation_success: any = null;
  text_validation: any = null;

  //rol reporte
  public USER: any = localStorage.getItem("user");
  public user: any;
  public id_usuario: string = "";
  public estado_reporte: string = "1";
  public tipo_rol_reporte: string = "sala";
  //fecha_reporte
  public _fecha_inicial: string = "";

  public _hora_inicial: string = "";
  public hora_final: string = "";
  public fecha_completa_inicial: string = "";
  public fecha_completa_final: string = "";


  //reporte sala
  public motivo_sala: string = "";
  public reunion_virtual: string = "";
  public ubicacion_sala: string = "";
  public empresa: string = "";
  public material_requerido: string = "";

  public salaList: any = [];

  ubicacion_sala_select: data[] = [
    { value: '1', nombre: 'Sala de cristal' },
    { value: '2', nombre: 'Sala anexa' },
    // { value: '3', nombre: 'Roof garden' },
  ];

  empresa_select: data[] = [
    { value: '1', nombre: 'HWorkPlace' },
    { value: '2', nombre: 'iafwb' },
  ];

  private readonly _currentDate = new Date();
  readonly minDate = new Date(this._currentDate.getFullYear(), this._currentDate.getMonth(),
    this._currentDate.getDate());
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
    // { value: 'Finalizado', nombre: 'Finalizar' },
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
  ) {

  }
  ngOnInit(): void {

    let USER = localStorage.getItem("user");
    this.user = JSON.parse(USER ? USER : '');
    this.id_usuario = this.user.id;

    this.getData();

    this.options = {
      plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
      initialDate: new Date(),
      locale: 'es',
      headerToolbar: {
        left: 'prev,next today',
        center: 'title',
        right: 'dayGridMonth,timeGridWeek,timeGridDay',
      },
      buttonText: {
        today: 'Hoy',        // Cambia el texto del botón "Today" a "Hoy"
        month: 'Mes',        // Cambia "Month" a "Mes"
        week: 'Semana',      // Cambia "Week" a "Semana"
        day: 'Día',          // Cambia "Day" a "Día"
        list: 'Agenda'       // Opcional si usas la vista de lista
      },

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

    if (this.hasPermiso.hasPermiso(['responsable_area'], this.user)) {
      this.ubicacion_sala_select.push({ value: '3', nombre: 'Roof garden' });
    }
  }


  get fecha_inicial(): string {
    return this._fecha_inicial;
  }

  set fecha_inicial(value: string) {
    this._fecha_inicial = value;
    this.actualizarDatosVisita();
  }

  get hora_inicial(): string {
    return this._hora_inicial;
  }

  set hora_inicial(value: string) {
    this._hora_inicial = value;
    this.actualizarDatosVisita();
  }

  private actualizarDatosVisita() {
    // Crear una nueva referencia del objeto para forzar la detección de cambios
    this.datos_reporte_sala = {
      ...this.datos_reporte_sala,
      fecha: this._fecha_inicial,
      hora: this._hora_inicial
    };
  }

  config() {
    this.salaService.listConfig().subscribe((resp: any) => {
      console.log(resp);


      this.usuarios = resp.usuarios.data;
      // this.ajustes = resp.ajustes;

      console.log(resp);

      // this.dataSource = new MatTableDataSource<any>(this.usuarios);

      this.usuarios.forEach((item: any) => {
        this.usuariosarray.push(
          item.id + ' ' + item.name + ' ' + item.app_paterno
          + ' ' + item.app_materno + ' ' + item.puesto
        );
        console.log(item.puesto);

      });


      console.log(this.usuarios);
      // this.selectedId = resp.insumos[0].nombre_insumo;
      this.insumos_config = resp.insumos;
      this.cargandoEmpresa = false; // Ya llegó el valor
    }, error => {
      this.cargandoEmpresa = false; // También ocultar el spinner si hay error
    });




  }

  /********************** INVOLUCRADOS INFINITOS *************************/

  removeInvolucrado(i: number) {
    this.involucradosFront.splice(i, 1);
    this.involucrados.splice(i, 1);
    this.control.splice(i, 1);
    console.log("borrado para la vista: ", this.involucrados);

    setTimeout(() => {
      this.involucrados = this.involucradoEnPantalla();
      this.involucrados.unshift("");
      this.selectedId = 'g';
    }, 100);


  }

  addInvolucradoFront(i: number) {
    if (this.selectedId || this.involucradosFront.length == 0) {
      // this.primerInvolucradoVacio = this.selectedUser

      // if (this.selectedId == '') {
      //   this.involucradosFront.push((this.selectedId).toString())
      // }

      this.involucradosFront = this.involucradoEnPantalla();
      this.involucradosFront.unshift("");

      // console.log(this.involucradosFront+"entró al if de add involucrado");

      this.control.push(new FormControl());
      this.selectedId = '';
    }
    else {
      console.log('sedr');
    }
    // console.log(this.involucrados);

  }
  onOptionSelected(event: any) {
    this.selectedUser = event.option.value;
    this.selectedId = event.option.value[0];
    // this.selectedId = '';
    this.involucrados.push((this.selectedId).toString())
    // console.log(this.involucrados);

    this.involucrados = this.involucradoEnPantalla();
    this.involucrados.unshift("");
    // console.log(this.selectedUser);
    // this.addInvolucrado();

    // this.reEnlistaInvolucrados();


  }

  private _filter(val: string): { id: number, name: string, app_paterno: string, app_materno: string, puesto: string }[] {
    // console.log(this.filcountries);
    const formatval = val.toLowerCase();
    return this.usuarios.filter((usuario: any) => (usuario.name.toLowerCase().indexOf(formatval) === 0
      || usuario.app_paterno.toLowerCase().indexOf(formatval) === 0
      || usuario.app_materno.toLowerCase().indexOf(formatval) === 0
      || usuario.puesto.toLowerCase().indexOf(formatval) === 0));
  }


  /************************* INSUMOS INFINITOS *************************/

  addInsumoFront(i: number) {
    if ((this.insumos[i] && this.insumosCantidad[i] > 0) || this.insumosFront.length == 0) {
      // this.primerInsumoVacio = this.selectedUser
      console.log(this.insumosCantidad[i]);
      console.log(this.insumosCantidad);

      this.insumosFront.push(this.insumos[i]);
      // this.insumosCantidad.push(this.insumosCantidad[i]);

      // this.insumosFront.unshift("");


    }
    else {
      console.log('iseed');
    }
    // console.log(this.insumos);

  }


  removeInsumo(i: number) {
    this.insumosFront.splice(i, 1);
    this.insumos.splice(i, 1);
    this.insumosCantidad.splice(i, 1);
    console.log("borrado para la vista: ", this.insumos);

    // setTimeout(() => {
    //   this.insumos = this.involucradoEnPantalla();
    //   this.insumos.unshift("");
    this.selectedIdi = 'g';
    // }, 100);


  }

  onInsumoSelected(event: any, i: number) {
    this.insumos[i] = event.target.value;
    console.log(this.insumos);
    // console.log(this.involucradoEnPantalla());

    this.max = this.insumos_config[parseInt(this.insumos[i])].cantidad;

  }

  involucradoEnPantalla(): any[] {
    const listInvolucrados: any[] = [];

    const involucradosElements = document.getElementsByClassName('involucrados');
    Array.from(involucradosElements).forEach((element: any) => {
      console.log(element.value);

      if (element.value != "") {
        listInvolucrados.push(element.value);
      }

    });

    return listInvolucrados;
  }


  private getData(): void {
    this.salaList = [];
    this.salaService.listSala().subscribe((resp: any) => {
      this.salaList = resp.sala.data.map((sala: any) => ({
        id: sala.id_reporte_sala,
        title: sala.motivo_sala + ' (' + this.getSala(sala.tipo_sala) + ')', // Ajusta este campo con el dato correspondiente
        start: sala.fecha_inicial, // Ajusta con el campo correspondiente al inicio del evento
        end: sala.fecha_final, // Ajusta con el campo correspondiente al final del evento
        color: this.getColor(sala.tipo_sala), // Llama a una función para asignar el color según el tipo de evento
      }));
      this.options.events = this.salaList; //asigna al calendario
      // console.log(resp.sala.data);
    });

  }

  getColor(tipo: string): string {
    switch (tipo) {
      case '1': return '#1E90FF'; // Azul para cristal
      case '2': return '#FFA500'; // Naranja para normal
      case '3': return '#32CD32'; // Verde para roof
      default: return '#000000'; // Color por defecto
    }
  }

  getSala(tipo: string): string {
    switch (tipo) {
      case '1': return 'Cristal'; // Azul para cristal
      case '2': return 'Anexa'; // Naranja para anexa
      case '3': return 'Roof'; // Verde para roof
      default: return 'Na'; // Color por defecto
    }
  }


  getFechaHoraInicial(): string {
    if (this.fecha_inicial && this.hora_inicial) {
      const [hours, minutes] = this.hora_inicial.split(':').map(Number);
      const combinedDateTime = new Date(this.fecha_inicial);
      combinedDateTime.setHours(hours, minutes);
      return combinedDateTime + '';
    }
    return '';
  }

  calcularFechaFinal(): string {
    if (this.hora_final && this.hora_final) {
      const [hours, minutes] = this.hora_final.split(':').map(Number); // Desglose de hora y minutos
      const fechaCombinada = new Date(this.fecha_inicial); // Copia de fecha_inicial
      fechaCombinada.setHours(hours, minutes); // Establece la hora y los minutos
      return fechaCombinada + '';
    }
    return '';
  }

  validarInsumos(formdata: any) {
    // if (this.insumosFront.length !== this.insumosCantidad.length) {
    const minLength = Math.min(this.insumosCantidad.length, this.insumos.length);
    let x: { insumo_id: string, cantidad: number }[] = [];
    for (let i = 0; i < minLength; i++) {
      if (this.insumos[i] && this.insumosCantidad[i] > 0) {
        x.push({ insumo_id: this.insumos_config[parseInt(this.insumos[i])].id_reporte_resguardo, cantidad: this.insumosCantidad[i] });
      }
    }
    formdata.append('insumos', JSON.stringify(x));
  }

  save() {
    this.disabled();

    this.datos_reporte_sala['fecha'] = this.fecha_inicial;
    this.datos_reporte_sala['hora'] = this.hora_inicial;

    // console.log(this.datos_reporte_sala);
    // console.log('al save:' + this.advierteHorasCruzadas());
    // if (this.advierteHorasCruzadas()) return;
    // console.log(this.advierteHorasCruzadas());

    this.text_validation = false;

    // console.log(this.getFechaHoraInicial());
    this.fecha_completa_inicial = this.getFechaHoraInicial();
    this.fecha_completa_final = this.calcularFechaFinal();

    this.involucradosEnviar = this.involucradoEnPantalla();


    let formdata = new FormData();
    formdata.append("fecha_inicial", this.fecha_completa_inicial);
    formdata.append("fecha_final", this.fecha_completa_final);
    formdata.append("hora_inicial", this.hora_inicial);
    formdata.append("hora_final", this.hora_final);
    formdata.append("tipo_rol_reporte", this.tipo_rol_reporte);
    formdata.append("estado_rol_reporte", this.estado_reporte);
    formdata.append("id_usuario", this.id_usuario);
    formdata.append("tipo_sala", this.ubicacion_sala);
    formdata.append("motivo_sala", this.motivo_sala);
    formdata.append("empresa", this.empresa);
    formdata.append("material_requerido", this.material_requerido);
    formdata.append("involucrados", this.involucradosEnviar.join(","));
    if (this.reunion_virtual) {
      formdata.append("reunion_virtual", this.reunion_virtual);
    }
    //   // console.log(this.fecha_completa_inicial);
    //   // console.log(this.fecha_completa_final);
    this.validarInsumos(formdata);

    this.valid_form = false;
    formdata.forEach((value, key) => {
      if (!value && (this.reunion_virtual && this.empresa) && (key !== 'material_requerido' && key !== 'involucrados')) {
        this.text_validation = 'Completa todos los campos';
        this.valid_form = true;
        console.log(`${key} está vacío`);
      }
    });


    if (this.valid_form ) { // } && (this.addSalaComponent.validformdata() === false)) { // analizar funcionamiento
      return;
    }

    if (this.solicito_sala) {
      console.log(this.addSalaComponent.validformdata());
    }

    
  //----------------------
    
   this.text_validation = null;
this.text_validation_success = null; // Siempre es bueno limpiar el éxito también

this.salaService.storeSala(formdata).subscribe({
  // Bloque de ÉXITO (Se ejecuta si el backend devuelve 200, 201, etc.)
  next: (resp: any) => {
    console.log('Respuesta de Éxito (Status 2xx):', resp);

    // * Opción A: Tu backend devuelve códigos de error DENTRO del cuerpo 200 OK
    if (resp.message == 409 || resp.message == 403) {
      this.text_validation = resp.message_text;
      this.text_validation_success = null; // Asegúrate de limpiar el éxito
    } 
    // Opción B: Si no hay códigos de error internos, es un éxito real
    else {
      this.text_validation_success = "Se guardó con exito la reunión!";
      this.text_validation = null;
      this.datos_reporte_sala['id_reporte_sala'] = resp.id_reporte_sala + '';

      // Lógica de guardado condicional
      if (this.datos_reporte_sala['id_reporte_sala'] != '' && this.addSalaComponent.validformdata() !== false && this.solicito_sala) {
        this.addSalaComponent.save();
      }
    }
  }, 

  // Bloque de ERROR (Se ejecuta si el backend devuelve 4xx, 5xx, o falla la red)
  error: (error: any) => {
    console.log('Error HTTP (Status 4xx/5xx):', error);

    // Es fundamental usar error.status para el código HTTP
    if (error.status === 409) {
      // Intenta obtener el mensaje del cuerpo del error (puede variar)
      const errorBody = error.error; 
      this.text_validation = errorBody.message_text || 'Conflicto de datos: El recurso ya existe (409).';
    } else if (error.status === 403) {
      this.text_validation = 'Acceso denegado (403).';
    } else {
      // Manejar otros errores generales del servidor
      this.text_validation = 'Ocurrió un error inesperado al guardar la reunión.';
    }
    // Limpia el mensaje de éxito en caso de error
    this.text_validation_success = null; 
  }
});

  //----------------------


    // console.log(this.fecha_inicial);
  }

  filtrarFechas = (fecha: Date | null): boolean => {
    const day = (fecha || new Date()).getDay();
    // Devuelve true para habilitar los días que no son sábado (6) o domingo (0)
    return day !== 0 && day !== 6;
  };

  disabled() {
    this.text_validation_success = null;
    this.text_validation = null;
  }

  validarHora() {
    if (this.hora_inicial === this.hora_final) {
      this.text_validation = 'La hora inicial y la hora final no pueden ser iguales.';
      this.hora_final = '';
      this.hora_inicial = '';
      return;
    }

    const [horas, minutos] = this.hora_inicial.split(':').map(Number);
    if (horas < 9 || horas > 18 || (horas === 18 && minutos > 0)) {
      // Si la hora está fuera del rango, puedes restablecerla o mostrar un mensaje
      // alert('Por favor, selecciona una hora entre las 9:00 y las 18:00.');
      this.text_validation = 'Por favor, selecciona una hora entre las 9:00 y las 18:00.';
      this.hora_inicial = '';  // Opcionalmente, restablece la hora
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

    // this.id_usuario
    this.salaService.listcitasbyid(this.id_usuario).subscribe((resp: any) => {

      console.log(resp);

      this.totalData = resp.length;
      this.cita_generals = resp.data;
      this.getTableDataGeneral();

      this.dataSource = new MatTableDataSource<any>(this.citas_id_List);
      this.calculateTotalPages(this.totalData, this.pageSize);
    })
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

  selectSala(sala: any) {
    this.cita_selected = sala;
  }


  deleteSala() {
    this.salaService.deleteSala(this.cita_selected.id_reporte_sala).subscribe((resp: any) => {
      console.log(resp);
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


  // eslint-disable-next-line @typescript-eslint/no-explicit-any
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
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const aValue = (a as any)[sort.active];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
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
      this.pageIndex = pageNumber + 1;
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
    if (this.totalPages % 1 != 0) {
      this.totalPages = Math.trunc(this.totalPages + 1);
    }
    /* eslint no-var: off */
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
      this.tipo_estado_select = this.tipo_estado_select.filter(
        item => item.value !== 'Procesando'
      );
    }
  }


  getEstadoTexto(data: any): { style: string, nombre: string } {

    // console.log(data);

    if (data.estado_reporte.length === 0) {
      return {
        style: 'status-orange', nombre: 'Pendiente'
      };
    }
    // Procesando
    // Finalizado
    // Informe
    // Reportado
    switch (data.estado_reporte[data.estado_reporte.length - 1].estado_reporte) {
      case 'Procesando':
        return {
          style: 'status-blue', nombre: 'Procesando'
        };
      case 'Finalizado':
        return {
          style: 'status-green', nombre: 'Finalizado'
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


  // istatus(data: any, estado: string) {

  //   if (data.estado_reporte.length === 0) {
  //     return false;
  //   }


  //   let ultimoestado = data.estado_reporte[data.estado_reporte.length - 1].estado_reporte;

  //   if (ultimoestado === estado) {
  //     return true;
  //   } else {
  //     return false;
  //   }

  // }

  advierteHorasCruzadas() {
    if (!this.fecha_inicial || !this.hora_inicial || !this.hora_final) {
      return true;
    }

    // Normaliza la fecha para formato yyyy-mm-dd
    const fecha = new Date(this.fecha_inicial).toISOString().slice(0, 10);

    // Si la hora es tipo string y tiene formato hh:mm

    const nuevaFechaInicio = `${fecha} ${this.hora_inicial}:00`;
    const nuevaFechaFin = `${fecha} ${this.hora_final}:00`;

    // console.log('\n' + "fecha de ahorita: " + nuevaFechaInicio);
    // console.log('fecha_final: ' + this.fecha_inicial);

    for (const sala of this.salaList) {
      const salaInicio = sala.start;
      const salaFin = sala.end;

      // Si la fecha es el mismo día y hay cruce de horas
      // if (parseInt(sala.id) % 2 !== 0) {
        // console.log(` ${sala.id} : ` + salaInicio);
        // console.log(` ${sala.id} : ` + salaFin);
        // console.log("get sala; " + this.getSala(this.ubicacion_sala) + '\n');
      // }

      if (
        sala.title.includes(this.getSala(this.ubicacion_sala)) && (
          // salaInicio === nuevaFechaInicio ||
          (nuevaFechaInicio >= salaInicio && nuevaFechaInicio < salaFin) ||
          (nuevaFechaFin > salaInicio && nuevaFechaFin <= salaFin) ||
          (nuevaFechaInicio <= salaInicio && nuevaFechaFin >= salaFin)
        )
      ) {
        console.log(sala);
        this.text_validation = 'El horario seleccionado se cruza con otra reunión agendada.';
        break;
      }
    }
    // console.log('con el operador para el bool (!!)' + !!this.text_validation);
    // console.log("lo que tiene en realidad: " + this.text_validation);

    return !!this.text_validation; // Devuelve true si hay cruce de horas
  }




  copyreunion(liga: any) {

    navigator.clipboard.writeText(liga).then(() => {
      console.log('Texto copiado al portapapeles');
    }).catch(err => {
      console.error('Error al copiar: ', err);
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

    // console.log(data);

    this.text_validation_success = false;
    this.text_validation = null;
    this.EstadoReportesServices.storeEstado(data).subscribe((resp: any) => {
      console.log(resp);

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

    // console.log(data);

    this.text_validation_success = false;
    this.text_validation = null;
    this.EstadoReportesServices.storeEstado(data).subscribe((resp: any) => {
      console.log(resp);

      if (resp.message == 403) {
        this.text_validation = resp.message_text;
      } else {
        this.text_validation_success = "Se notifico tu observación";

        this.tipo_estado = "";
        this.observaciones = "";
      }
    })
  }



}
