import { Component } from '@angular/core';
import { SalaService } from '../../sala/service/sala.service';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import dayGridPlugin from '@fullcalendar/daygrid';
import { MatTableDataSource } from '@angular/material/table';
import { SaludService } from '../service/salud.service';
import { ActivatedRoute } from '@angular/router';


interface data {
  value: string;
  nombre: string;
}

declare var $: any;

@Component({
  selector: 'app-edit-salud',
  templateUrl: './edit-salud.component.html',
  styleUrls: ['./edit-salud.component.scss']
})
export class EditSaludComponent {
  options: any;

  private readonly _currentDate = new Date();
  readonly minDate = new Date(this._currentDate.getFullYear(), this._currentDate.getMonth(), this._currentDate.getDate());
  readonly maxDate = new Date(this._currentDate.getFullYear(), this._currentDate.getMonth() + 1, this._currentDate.getDate() + 15);
  // readonly minDate = new Date(this._currentYear - 0, 0, 1);
  // readonly maxDate = new Date(this._currentYear + 0, 1, 31);

  text_validation_success: any = null;
  text_validation: any = null;

  //rol reporte 
  public USER: any = localStorage.getItem("user");
  public user: any;
  public id_usuario: string = "";
  public estado_reporte: string = "1";
  public tipo_rol_reporte: string = "salud";
  //fecha_reporte
  public fecha_inicial: string = "";
  public fecha_final: string = "";

  public hora_final: string = "";
  public hora_inicial: string = "";
  public fecha_completa_inicial: string = "";
  public fecha_completa_final: string = "";


  //reporte salud
  public numero_cita: string = "";
  public estado_reporte_salud: string = "pendiente";
  public tipo_cita_salud: string = "";

  public citasList: any = [];

  tipo_cita_salud_select: data[] = [
    { value: '1', nombre: 'Medico' },
    { value: '2', nombre: 'Psicologo' },
    { value: '3', nombre: 'Nutriologo' },
  ];
  public citas_id_List: any = [];
  dataSource!: MatTableDataSource<any>;
  public cita_selected: any;
  public cita_id: any;
  cita_generals: any;
  text_citas_superadas: string = "";
  citasSuperadas: boolean = false;
  tipo_inical: string = '';

  constructor(
    public saludService: SaludService,
    public activedRoute: ActivatedRoute,
  ) {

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

      initialView: 'dayGridMonth',
      editable: false,
      selectable: true,
      selectMirror: true,
      dayMaxEvents: true,

    };



    // id de usuario que esta insertando el registro

  }

  ngOnInit() {
    this.activedRoute.params.subscribe((resp: any) => {
      // console.log(resp.id);
      this.cita_id = resp.id;
    });
    this.getData(); // llama a showData, y este llama contarCitas

    
  }
  
  public contarCitas() {
    this.citasSuperadas = false;
    this.text_citas_superadas = "";
    if (this.tipo_cita_salud == "1") return;
    
    console.log(this.tipo_cita_salud);
    let cont: number = 1;
    let limite: number = this.tipo_cita_salud == "2"? 4 : this.tipo_cita_salud == "3" ? 2 : 0;
    
    console.log(this.cita_generals);
    console.log(this.tipo_inical);

    if (this.tipo_inical === this.tipo_cita_salud) cont = 0;

    for (const res of this.cita_generals) {
      if (res.rolreporte.id_usuario !== this.id_usuario) continue;
      console.log(limite);
      console.log(cont);

      const citaMes = new Date(res.fecha_inicial).getMonth();
      const citaAnio = new Date(res.fecha_inicial).getFullYear();
      const actualMes = new Date().getMonth();
      const actualAnio = new Date().getFullYear();

      if (citaMes !== actualMes || citaAnio !== actualAnio) continue;

      if (this.tipo_cita_salud == res.tipo_cita_salud) {
        console.log(res);

        if (cont == limite) this.text_citas_superadas = `No puedes superar el límite de 
          ${cont} citas al mes con el/la ${this.getTitle(this.tipo_cita_salud)}/a`;
        else cont++;

        console.log(cont);
        console.log(limite);
        // console.log(limite == cont);
        this.citasSuperadas = limite == cont;

      }

    }
    console.log(limite);

  }

  public showData() {
    this.saludService.showSalud(this.cita_id).subscribe((resp: any) => {
      // this.numero_cita = resp.reporte.num_cita_salud.toString();
      this.tipo_cita_salud = resp.reporte.tipo_cita_salud;
      // this.reunion_virtual = resp.reporte.reunion_virtual;
      this.fecha_inicial = new Date(resp.reporte.fecha_inicial).toISOString();
      this.hora_inicial = resp.reporte.hora_inicial;
      this.hora_final = resp.reporte.hora_final;
      
      this.tipo_inical = this.tipo_cita_salud;
      console.log(this.tipo_inical);
      this.contarCitas();
    });


  }


  private getData(): void {
    this.citasList = [];
    this.saludService.listSalud().subscribe((resp: any) => {
      this.cita_generals = resp.usuarios.data; // Guarda todos los reportes de salud
      this.citasList = this.cita_generals.map((usuario: any) => ({
        id: usuario.id_reporte_salud,
        title: 'Cita con ' + this.getTitle(usuario.tipo_cita_salud), // Ajusta este campo con el dato correspondiente
        start: usuario.fecha_inicial, // Ajusta con el campo correspondiente al inicio del evento
        end: usuario.fecha_final, // Ajusta con el campo correspondiente al final del evento
        color: this.getColor(usuario.tipo_cita_salud), // Llama a una función para asignar el color según el tipo de evento
      }));
      this.options.events = this.citasList; //asigna al calendario
      // console.log(this.citasList);

      this.showData();
    });

  }

  getColor(tipo: string): string {
    switch (tipo) {
      case '1': return '#1E90FF'; // Azul para doctor
      case '2': return '#32CD32'; // Verde para nutrición
      case '3': return '#FFA500'; // Naranja para psicología
      default: return '#000000'; // Color por defecto
    }
  }

  getTitle(tipo: any): string {
    switch (tipo) {
      case '1': return 'Médico';
      case '2': return 'Psicólogo';
      case '3': return 'Nutriólogo';
      default: return 'Evento';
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
    if (this.fecha_inicial && this.hora_inicial) {
      const [hours, minutes] = this.hora_inicial.split(':').map(Number); // Desglose de hora y minutos
      const fechaCombinada = new Date(this.fecha_inicial); // Copia de fecha_inicial
      fechaCombinada.setHours(hours, minutes); // Establece la hora y los minutos
      // Sumar 1 hora a la fecha combinada
      fechaCombinada.setHours(fechaCombinada.getHours() + 1);
      return fechaCombinada + '';
    }
    return '';
  }

  save() {
    if (this.advierteHorasCruzadas()) return;

    this.text_validation = false;
    // if (!this.numero_cita || !this.tipo_cita_salud || !this.fecha_inicial) {
    //   this.text_validation = " Debes tener todos los datos completados";
    //   return;
    // }

    this.fecha_completa_inicial = this.getFechaHoraInicial();
    this.fecha_completa_final = this.calcularFechaFinal();


    let formdata = new FormData();
    formdata.append("fecha_inicial", this.fecha_completa_inicial);
    formdata.append("fecha_final", this.fecha_completa_final);
    formdata.append("hora_inicial", this.hora_inicial);
    formdata.append("hora_final", this.hora_final);
    formdata.append("tipo_rol_reporte", this.tipo_rol_reporte);
    formdata.append("estado_rol_reporte", this.estado_reporte);
    formdata.append("id_usuario", this.id_usuario);
    formdata.append("tipo_cita_salud", this.tipo_cita_salud);
    formdata.append("numero_cita", this.numero_cita);
    formdata.append("estado_reporte_salud", this.estado_reporte_salud);

    console.log(formdata.get("tipo_cita_salud"));
    // console.log(this.fecha_completa_inicial);
    // console.log(this.fecha_completa_final);

    this.text_validation = null;
    this.saludService.editSalud(formdata, this.cita_id).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.text_validation = resp.message_text;
      }
      this.text_validation_success = "Se Guardo con exitó el comunciado!";

      this.numero_cita = "";
      this.tipo_cita_salud = "";
      this.fecha_inicial = "";
      this.hora_inicial = "";
      this.hora_final = "";

    });
    // console.log(this.fecha_inicial);
  }

  disabled() {
    this.text_validation_success = null;
    this.text_validation = null;
  }

  deleteCita() {
    this.saludService.deleteSalud(this.cita_selected.id_reporte_salud).subscribe((resp: any) => {
      console.log(resp);
      let INDEX = this.citas_id_List.findIndex((item: any) => item.id_reporte_salud == this.cita_selected.id_reporte_salud);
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

  validarHora() {

    const [horas, minutos] = this.hora_inicial.split(':').map(Number);
    if (horas < 9 || horas > 18 || (horas === 18 && minutos > 0)) {
      // Si la hora está fuera del rango, puedes restablecerla o mostrar un mensaje
      // alert('Por favor, selecciona una hora entre las 9:00 y las 18:00.');
      this.text_validation = 'Por favor, selecciona una hora entre las 9:00 y las 18:00.';
      this.hora_inicial = '';  // Opcionalmente, restablece la hora
    }
  }

  filtrarFechas = (fecha: Date | null): boolean => {
    const day = (fecha || new Date()).getDay();
    // Devuelve true para habilitar los días que no son sábado (6) o domingo (0)
    return day !== 0 && day !== 6;
  };

  selectRol(rol: any) {
    this.cita_selected = rol;
  }

  advierteHorasCruzadas() {
    if (!this.fecha_inicial || !this.hora_inicial) return true;

    // Normaliza la fecha para formato yyyy-mm-dd
    const fecha = new Date(this.fecha_inicial).toISOString().slice(0, 10);

    // Calcula la fecha/hora inicial y final de la nueva cita
    const nuevaFechaInicio = new Date(`${fecha}T${this.hora_inicial}`);
    // Calcula la fecha/hora final sumando 1 hora a la inicial (como en calcularFechaFinal)
    const nuevaFechaFin = new Date(this.calcularFechaFinal());

    this.text_validation_success = null;

    for (const cita of this.cita_generals) {
      // cita.fecha_inicial y cita.fecha_final ya incluyen la hora
      const citaInicio = new Date(cita.fecha_inicial);
      const citaFin = new Date(cita.fecha_final);

      // Solo compara si es el mismo día
      if (citaInicio.toDateString() === nuevaFechaInicio.toDateString()) {
        // Verifica si hay cruce de horas
        if (nuevaFechaInicio < citaFin && nuevaFechaFin > citaInicio) {
          this.text_validation_success = 'El horario seleccionado se cruza con otra cita agendada.';
          break;
        }
      }
    }

    return !!this.text_validation_success; // Devuelve true si hay cruce de horas
  }

}
