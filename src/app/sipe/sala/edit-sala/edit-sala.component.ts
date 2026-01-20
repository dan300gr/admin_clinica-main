import { Component } from '@angular/core';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import dayGridPlugin from '@fullcalendar/daygrid';
import { SalaService } from '../service/sala.service';
import { ActivatedRoute } from '@angular/router';
import { FormControl } from '@angular/forms';
import { debounceTime, map, Observable, startWith } from 'rxjs';
import { MatTableDataSource } from '@angular/material/table';

interface data {
  value: string;
  nombre: string;
}

@Component({
  selector: 'app-edit-sala',
  templateUrl: './edit-sala.component.html',
  styleUrls: ['./edit-sala.component.scss']
})
export class EditSalaComponent {
  options: any;

  valid_form: boolean = false;
  valid_form_success: boolean = false;
  text_validation: any = null;

  //rol reporte 
  public USER: any; // = localStorage.getItem("user");
  public user: any;
  public id_usuario: string = "";
  public estado_reporte: string = "1";
  public tipo_rol_reporte: string = "sala";
  //fecha_reporte
  public fecha_inicial: string = "";

  public hora_inicial: string = "";
  public hora_final: string = "";
  public fecha_completa_inicial: string = "";
  public fecha_completa_final: string = "";


  //reporte sala
  public motivo_sala: string = "";
  public reunion_virtual: string = "";
  public ubicacion_sala: string = "";
  public empresa: string = "";

  public salaList: any = [];

  ubicacion_sala_select: data[] = [
    { value: '1', nombre: 'Sala cristal' },
    { value: '2', nombre: 'Sala normal' },
    { value: '3', nombre: 'Sala roof' },
  ];

  empresa_select: data[] = [
    { value: '1', nombre: 'HWorkPlace' },
    { value: '2', nombre: '#empresa' },
  ];

  private readonly _currentDate = new Date();
  readonly minDate = new Date(this._currentDate.getFullYear(), this._currentDate.getMonth(), this._currentDate.getDate());
  readonly maxDate = new Date(this._currentDate.getFullYear(), this._currentDate.getMonth() + 1, this._currentDate.getDate() + 15);

  public selectedIdi: string = "";

  /** INSUMOS INFINITOS */
  public insumosFront: number[] = [];
  public insumos: number[] = [];
  public insumosCantidad: any[] = [];

  public insumos_config: any[] = [];
  max: any = [];
  cargandoEmpresa = true;

  public sala_id: any;
  observaciones: any;
  /** INVOLUCRADOS INFINITOS */

  public involucradosFront: string[] = [""];
  public involucrados: string[] = [];
  public involucradosEnviar: string[] = [];
  public selectAgregar: boolean = false;
  public valueInputInvlcrds: string[] = [];

  control: FormControl[] = [new FormControl()];
  filcountries$!: Observable<{ id: number, name: string, app_paterno: string, app_materno: string, puesto: string }[]>;
  public selectedId: string = " ";
  selectedUser: any;

  public usuarios: any = [];
  public usuariosarray: string[] = [];


  constructor(
    public salaService: SalaService,
    public activedRoute: ActivatedRoute,

  ) {

  }
  ngOnInit(): void {

    let USER = localStorage.getItem("user");
    this.user = JSON.parse(USER ? USER : '');
    this.id_usuario = this.user.id;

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
    this.getData();

    this.activedRoute.params.subscribe((resp: any) => {
      // console.log(resp.id);
      this.sala_id = resp.id;
    });

    this.config(); // incluye el showData()

  }

  config() {
    this.salaService.listConfig().subscribe((resp: any) => {
      console.log(resp);
      // this.selectedId = resp.insumos[0].nombre_insumo;
      this.insumos_config = resp.insumos;
      this.cargandoEmpresa = false; // Ya llegó el valor
      this.usuarios = resp.usuarios.data;

      this.usuarios.forEach((item: any) => {
        this.usuariosarray.push(item.id + ' ' + item.name + ' ' + item.app_paterno + ' ' + item.app_materno + ' ' + item.puesto);
        console.log(item.puesto);

      });

      console.log(this.usuarios);

      this.showData();

    }, error => {
      this.cargandoEmpresa = false; // También ocultar el spinner si hay error
    });




    this.filcountries$ = this.control[0].valueChanges.pipe(
      debounceTime(500),
      startWith(''),
      map(val => this._filter(val))

    );

  }

  private _filter(val: string): { id: number, name: string, app_paterno: string, app_materno: string, puesto: string }[] {
    // console.log(this.filcountries);
    const formatval = val.toLowerCase();
    return this.usuarios.filter((usuario: any) => (usuario.name.toLowerCase().indexOf(formatval) === 0
      || usuario.app_paterno.toLowerCase().indexOf(formatval) === 0
      || usuario.app_materno.toLowerCase().indexOf(formatval) === 0
      || usuario.puesto.toLowerCase().indexOf(formatval) === 0));
  }

  addInsumoFront(i: number) {
    console.log(this.insumosCantidad[i]);
    console.log(this.insumosCantidad);
    console.log(this.insumos[i]);
    if (((this.insumos[i] || this.insumos[i] == 0) && this.insumosCantidad[i] > 0) || this.insumosFront.length == 0) {
      // this.primerInvolucradoVacio = this.selectedUser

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
    this.insumos[i] = parseInt(event.target.value);
    console.log(this.insumos);
    // console.log(this.involucradoEnPantalla());

    this.max[i] = this.insumos_config[this.insumos[i]].cantidad;

  }


  /************************** INVOLCURADO INFINITOS ************************/

  removeInvolucrado(i: number) {
    console.log("i: ", i, this.involucradosFront);
    //antes de borrar se agrege el id a la lista desplegable


    this.involucradosFront.splice(i, 1);
    this.involucrados.splice(i, 1);
    this.control.splice(i, 1); // Remove the FormControl at index i
    console.log("borrado para la vista: ", this.involucrados);

    setTimeout(() => {
      this.involucrados = this.involucradoEnPantalla();
      this.involucrados.unshift("");
      this.selectedId = 'g';
    }, 100);


    // this.reEnlistaInvolucrados();

  }

  addInvolucradoFront(i: number) {
    if (this.selectedId || this.involucradosFront.length == 0) {
      // this.primerInvolucradoVacio = this.selectedUser
      this.selectAgregar = true;


      this.involucradosFront = this.involucradoEnPantalla();
      // this.involucradosFront.unshift("");
      this.involucradosFront.unshift("");



      console.log(this.involucradosFront);

      this.control.push(new FormControl());
      this.selectedId = '';
      // console.log(i, this.control[i].value);
      // this.control[-1].setValue('');

      // console.log(i, this.control[i].value);
      console.log(this.control);
    }
    else {
      console.log('issecedUr');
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

  involucradoEnPantalla(callback?: (...args: any) => void): any[] {
    const listInvolucrados: any[] = [];

    const involucradosElements = document.getElementsByClassName('involucrados');
    Array.from(involucradosElements).forEach((element: any) => {
      // console.log(element.value);
      if (element.value != "") {

        listInvolucrados.push(element.value[0]);
      }

      if (typeof callback === 'function') {
        callback(element);
      }

    });


    return listInvolucrados;
  }

  public showData() {
    this.salaService.showSala(this.sala_id).subscribe((resp: any) => {
      console.log(resp);

      this.involucradosFront = [];
      this.valueInputInvlcrds = [];
      this.control = [];
      resp.involucrados.map((involucrado: any) => {
        console.log(involucrado);


        this.involucradosFront.push(
          involucrado.id_usuario.toString()
        );
        // this.valueInputInvlcrds.push(involucrado.id_usuario + '. ' + involucrado.name + ' - ' + involucrado.rol_involucrado);
        this.control.push(new FormControl(
          involucrado.id_usuario + '. ' + involucrado.name + ' - ' + involucrado.rol_involucrado
        ));

      });

      if (this.control.length === 0) {
        this.control.push(new FormControl());
      }


      this.motivo_sala = resp.reporte.motivo_sala;
      this.ubicacion_sala = this.ubicacion_sala_select[parseInt(resp.reporte.tipo_sala) - 1].value;
      // this.observaciones = resp.reporte.observaciones;
      this.empresa = resp.reporte.empresa;
      this.reunion_virtual = resp.reporte.reunion_virtual;
      this.fecha_inicial = new Date(resp.reporte.fecha_inicial).toISOString();
      this.hora_inicial = resp.reporte.hora_inicial;
      this.hora_final = resp.reporte.hora_final;
      this.insumosFront = resp.reporte.reporte_extraccion.objetos_sustraidos.data;

      this.insumos = resp.reporte.reporte_extraccion.objetos_sustraidos.data.map((objetoSus: any, index: number) =>{

        return this.insumos_config.findIndex((insumo: any) => insumo.id_reporte_resguardo == objetoSus.id_objeto_inventario)
      });
      this.insumosCantidad = resp.reporte.reporte_extraccion.objetos_sustraidos.data.map((objetoSus: any) => objetoSus.cantidad);
      console.log(this.insumos_config);
      console.log(this.insumos);

      this.insumos?.forEach((insumo: number, index: number) => {
        if (insumo >= 0 && insumo < this.insumos_config.length) {
          this.max[index] = this.insumos_config[insumo].cantidad;
        } else {
          console.warn(`Índice de insumo fuera de rango: ${insumo}`);
        }
      });
    });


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
      case '2': return 'Normal'; // Naranja para normal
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
    console.log('insumos:', this.insumos);
    console.log('insumosCantidad:', this.insumosCantidad);
    const minLength = Math.min(this.insumosCantidad.length, this.insumos.length);
    console.log(minLength);

    let x: { insumo_id: string, cantidad: number }[] = [];
    for (let i = 0; i < minLength; i++) {
      if ((this.insumos[i] == 0 || this.insumos[i]) && this.insumosCantidad[i] > 0) {
        /** POR QUÉ ME DA -1?? */
        x.push({ insumo_id: this.insumos_config[this.insumos[i]].id_reporte_resguardo, cantidad: this.insumosCantidad[i] }); // this.insumos[i]].id_reporte_resguardo -> .id_inventario_insumo
      }
    }
    formdata.append('insumos', JSON.stringify(x));
  }

  save() {
    this.text_validation = false;

    // console.log(this.getFechaHoraInicial());
    this.fecha_completa_inicial = this.getFechaHoraInicial();
    this.fecha_completa_final = this.calcularFechaFinal();
    this.involucradosEnviar = this.involucradoEnPantalla();


    let formdata = new FormData();
    formdata.append("motivo_sala", this.motivo_sala);
    formdata.append("tipo_sala", this.ubicacion_sala);
    formdata.append("empresa", this.empresa);
    formdata.append("fecha_inicial", this.fecha_completa_inicial);
    formdata.append("fecha_final", this.fecha_completa_final);
    formdata.append("hora_inicial", this.hora_inicial);
    formdata.append("hora_final", this.hora_final);
    formdata.append("tipo_rol_reporte", this.tipo_rol_reporte);
    formdata.append("involucrados", this.involucradosEnviar.join(","));
    formdata.append("estado_rol_reporte", this.estado_reporte);
    formdata.append("id_usuario", this.id_usuario);
    if (this.reunion_virtual) {
      formdata.append("reunion_virtual", this.reunion_virtual);
    }
    this.validarInsumos(formdata);

    console.log(formdata.get('insumos'));


    formdata.forEach((value, key) => {
      if (!value && (this.reunion_virtual && this.empresa) && !(key == 'involucrados' && !value)) {
        this.valid_form = true;
        console.log(`${key} está vacío`);
        return;
      }
    });
    if (this.valid_form) {
      return;
    }
    //   // console.log(this.fecha_completa_final);

    this.text_validation = null;
    this.salaService.editSala(formdata, this.sala_id).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.text_validation = resp.message_text;
      }
      this.text_validation = "Se Guardó con éxito la reunión!";

      this.ubicacion_sala = "";
      this.motivo_sala = "";
      this.fecha_inicial = "";
      this.hora_inicial = "";
      this.hora_final = "";

    });
    // console.log(this.fecha_inicial);
  }

  filtrarFechas = (fecha: Date | null): boolean => {
    const day = (fecha || new Date()).getDay();
    // Devuelve true para habilitar los días que no son sábado (6) o domingo (0)
    return day !== 0 && day !== 6;
  };

  disabled() {
    this.text_validation = null;
    this.valid_form = false;
    this.valid_form_success = false;
  }

  validarHora() {

    const [horas, minutos] = this.hora_inicial.split(':').map(Number);
    if (horas < 9 || horas > 18 || (horas === 18 && minutos > 0)) {
      // Si la hora está fuera del rango, puedes restablecerla o mostrar un mensaje
      // alert('Por favor, selecciona una hora entre las 9:00 y las 18:00.');
      this.text_validation = 'Por favor, selecciona una hora entre las 9:00 y las 18:00.';
      this.hora_inicial = '';  // Opcionalmente, restablece la hora
    }
  }
}
