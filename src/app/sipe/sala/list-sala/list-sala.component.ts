import { Component } from '@angular/core';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import dayGridPlugin from '@fullcalendar/daygrid';
import { SalaService } from '../service/sala.service';
import { HasPermisoService } from 'src/app/shared/directives/has-permiso.service';


@Component({
  selector: 'app-list-sala',
  templateUrl: './list-sala.component.html',
  styleUrls: ['./list-sala.component.scss']
})
export class ListSalaComponent {
  options: any;
  public salaList: any = [];

  public id_usuario: string = "";
  public nombre_usuario: string = "";
  public tipo_sala: string = "";
  public fecha_sala: string = "";
  public hora_incial: string = "";
  public hora_final: string = "";

  text_validation_success: any = null;
  text_validation: any = null;

  private readonly _currentDate = new Date();
  readonly minDate = new Date(this._currentDate.getFullYear(), this._currentDate.getMonth(), this._currentDate.getDate());
  readonly maxDate = new Date(this._currentDate.getFullYear(), this._currentDate.getMonth() + 1, this._currentDate.getDate() + 15);

  constructor(
    public salaService: SalaService,
    public hasPermiso: HasPermisoService,

  ) {

  }

  ngOnInit(): void {

    this.getTableData();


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
      events: [],
      // eventClick: this.openModal.bind(this),
      eventContent: (eventInfo: any) => {
        // Asegúrate de que `eventInfo.event.extendedProps` tenga la URL de la foto
        let imageUrl = eventInfo.event.extendedProps.photoUrl;
        let title = eventInfo.event.title;
        let description = eventInfo.event.extendedProps.description;

        return {
          html: `
        <div class="fc-event-custom">
          <img src="${imageUrl}" alt="Foto del usuario" class="user-photo" />
          <div class="event-title">${title}</div>
          <div class="tooltip">${description}</div> <!-- Tooltip personalizado -->
        </div>
      `,
        };
      },
      // eventClick: this.handleEventClick.bind(this),

      eventOverlap: true,
      initialView: 'dayGridMonth',
      editable: false,
      selectable: true,
      selectMirror: true,
      dayMaxEvents: true,
    };
  }
  // ngAfterViewInit(): void {
  //   this.hasPermiso.renderPluggingsDataTables();
  // }

  formatDate(date: any) {
    return date.toISOString().slice(0, 10); // Ajusta el formato según tus necesidades
  }
  formatTime(date: any) {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  }

  private getTableData(): void {
    this.salaList = [];
    this.salaService.listSala().subscribe((resp: any) => {
      this.salaList = resp.sala.data.map((sala: any) => ({
        id: sala.id_reporte_salud,
        title:  sala.motivo_sala + ' ('+this.getSala(sala.tipo_sala)+')', // Ajusta este campo con el dato correspondiente
        start: sala.fecha_inicial, // Ajusta con el campo correspondiente al inicio del evento
        end: sala.fecha_final, // Ajusta con el campo correspondiente al final del evento
        color: this.getColor(sala.tipo_sala), // Llama a una función para asignar el color según el tipo de evento
        photoUrl: sala.fotouser, // Asigna el campo de la foto
        description: sala.nameuser,
      }));
      this.options.events = this.salaList; //asigna al calendario
  //     console.log(this.citasList);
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

  validarHora() {
    const [horas, minutos] = this.hora_incial.split(':').map(Number);
    if (horas < 9 || horas > 18 || (horas === 18 && minutos > 0)) {
      // Si la hora está fuera del rango, puedes restablecerla o mostrar un mensaje
      // alert('Por favor, selecciona una hora entre las 9:00 y las 18:00.');
      this.text_validation = 'Por favor, selecciona una hora entre las 9:00 y las 18:00.';
      this.hora_incial = '';  // Opcionalmente, restablece la hora
    }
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

}
