import { Component } from '@angular/core';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import dayGridPlugin from '@fullcalendar/daygrid';
import { SaludService } from '../service/salud.service';

import { MatTableDataSource } from '@angular/material/table';

declare var $: any;
interface data {
  value: string;
  nombre: string;
}

@Component({
  selector: 'app-add-salud',
  templateUrl: './add-salud.component.html',
  styleUrls: ['./add-salud.component.scss']
})
export class AddSaludComponent {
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


  numCitasMayor: number = 0;
  citasSuperadas: boolean = false;
  text_citas_superadas: string = "";
  citasDeSalud: any;
  constructor(
    public saludService: SaludService,
  ) {

    let USER = localStorage.getItem("user");
    this.user = JSON.parse(USER ? USER : '');
    this.id_usuario = this.user.id;

    this.getData();

    if (this.numCitasMayor == 3) {
      this.text_validation = "No puedes agregar más de 3 citas por día";
      this.text_validation_success = null;
      this.citasSuperadas = true;
    }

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
    this.getTableData();
  }

  public contarCitas() {
    this.citasSuperadas = false;
    this.text_citas_superadas = "";
    if (this.tipo_cita_salud == "1") return;


    console.log(this.tipo_cita_salud);
    let cont: number = 1;
    let limite: number = this.tipo_cita_salud == "2" ? 4 : this.tipo_cita_salud == "3" ? 2 : 0;

    for (const res of this.cita_generals) {
      if (res.rolreporte.id_usuario !== this.id_usuario) continue;

      if (this.tipo_cita_salud == res.tipo_cita_salud) {
        console.log(res);

        if (cont == limite) this.text_citas_superadas = `No puedes superar el límite de 
          ${cont} citas al mes con el/la ${this.getTitle(this.tipo_cita_salud)}/a`;
        else cont++;  

        console.log(cont);
        console.log(limite);
        console.log(limite == cont);
        this.citasSuperadas = limite == cont;

      }

    }

  }


  private getData(): void {
    this.citasList = [];
    this.saludService.listSalud().subscribe((resp: any) => {
      this.citasDeSalud = resp.usuarios.data;
      this.citasList = this.citasDeSalud.map((usuario: any) => {

        return ({
          id: usuario.id_reporte_salud,
          title: 'Cita con ' + this.getTitle(usuario.tipo_cita_salud), // Ajusta este campo con el dato correspondiente
          start: usuario.fecha_inicial, // Ajusta con el campo correspondiente al inicio del evento
          end: usuario.fecha_final, // Ajusta con el campo correspondiente al final del evento
          color: this.getColor(usuario.tipo_cita_salud), // Llama a una función para asignar el color según el tipo de evento
        });
      });
      this.options.events = this.citasList; //asigna al calendario
      // console.log(this.citasList);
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

    // console.log(this.getFechaHoraInicial());
    this.fecha_completa_inicial = this.getFechaHoraInicial();
    this.fecha_completa_final = this.calcularFechaFinal();

    this.numero_cita = this.numCitasMayor + 1 + '';

    console.log(this.numero_cita);
    console.log(this.numCitasMayor);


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

    // console.log(this.fecha_completa_inicial);
    // console.log(this.fecha_completa_final);

    this.text_validation = null;
    this.saludService.storeSalud(formdata).subscribe((resp: any) => {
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
      let INDEX = this.citas_id_List.findIndex(
        (item: any) => item.id_reporte_salud == this.cita_selected.id_reporte_salud
      );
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



  // ------------------------- TABLA DE CITAS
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
    this.saludService.listcitasbyid(1).subscribe((resp: any) => {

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
  }

  selectRol(rol: any) {
    this.cita_selected = rol;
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
        if (
          (nuevaFechaInicio < citaFin && nuevaFechaFin > citaInicio)
        ) {
          this.text_validation_success = 'El horario seleccionado se cruza con otra cita agendada.';
          break;
        }
      }
    }

    return !!this.text_validation_success; // Devuelve true si hay cruce de horas
  }
}
