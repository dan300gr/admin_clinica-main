import { Component } from '@angular/core';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import dayGridPlugin from '@fullcalendar/daygrid';
import { SaludService } from '../service/salud.service';
import { HasPermisoService } from 'src/app/shared/directives/has-permiso.service';


@Component({
  selector: 'app-list-salud',
  templateUrl: './list-salud.component.html',
  styleUrls: ['./list-salud.component.scss']
})
export class ListSaludComponent {
  options: any;
  public citasList: any = [];

  public id_usuario: string = "";
  public nombre_usuario: string = "";
  public tipo_cita: string = "";
  public fecha_cita: string = "";
  public hora_incial: string = "";
  public hora_final: string = "";
  public habilitar_agendar: boolean = false;

  public id_cita_medica: string = "";
  public hora_agendar: string = "";
  public fecha_agendar: Date = new Date();
  public imagen_prev: any = "assets/img/user-06.jpg";

  text_validation_success: any = null;
  text_validation: any = null;

  private readonly _currentDate = new Date();
  readonly minDate = new Date(this._currentDate.getFullYear(), this._currentDate.getMonth(), this._currentDate.getDate());
  readonly maxDate = new Date(this._currentDate.getFullYear(), this._currentDate.getMonth() + 1, this._currentDate.getDate() + 15);

  constructor(
    public saludService: SaludService,
    public hasPermiso: HasPermisoService,
  ) {

  }


  ngOnInit() {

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
      events: this.citasList,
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
      eventClick: this.handleEventClick.bind(this),


      initialView: 'dayGridMonth',
      editable: false,
      selectable: true,
      selectMirror: true,
      dayMaxEvents: true,
    };
  }
// ngAfterViewInit(): void {
//     this.hasPermiso.renderPluggingsDataTables();
//   }

  handleEventClick(info: any) {
    const eventId = info.event.id; // Obtén el ID del evento
    // Aquí puedes hacer cualquier otra lógica que necesites
    // console.log("Evento clicado:", info);

    this.id_cita_medica = info.event.id
    this.nombre_usuario = info.event.extendedProps.description
    this.tipo_cita = info.event.title
    this.fecha_cita = this.formatDate(info.event.start)
    this.fecha_agendar = new Date(info.event.start); // o el valor que reciba 
    this.imagen_prev = info.event.extendedProps.photoUrl
    this.hora_incial = this.formatTime(info.event.start)
    this.hora_final = this.formatTime(info.event.end)

    // Muestra el modal
    const modalElement = document.getElementById('add_event');
    if (modalElement) {
      const modal = new (window as any).bootstrap.Modal(modalElement); // Usar window para acceder a bootstrap
      modal.show();
    }
    // Aquí puedes cargar información del evento en el formulario si es necesario
  }

  formatDate(date: any) {
    return date.toISOString().slice(0, 10); // Ajusta el formato según tus necesidades
  }
  formatTime(date: any) {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  }

  private getTableData(): void {
    this.citasList = [];
    this.saludService.listSalud().subscribe((resp: any) => {
      this.citasList = resp.usuarios.data.map((usuario: any) => ({
        id: usuario.id_reporte_salud,
        title: 'Cita con ' + this.getTitle(usuario.tipo_cita_salud), // Ajusta este campo con el dato correspondiente
        start: usuario.fecha_inicial, // Ajusta con el campo correspondiente al inicio del evento
        end: usuario.fecha_final, // Ajusta con el campo correspondiente al final del evento
        color: this.getColor(usuario.tipo_cita_salud), // Llama a una función para asignar el color según el tipo de evento
        photoUrl: usuario.fotouser, // Asigna el campo de la foto
        description: usuario.nameuser,
      }));
      this.options.events = this.citasList; //asigna al calendario
      console.log(this.citasList);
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
    if (this.fecha_agendar && this.hora_incial) {
      const [hours, minutes] = this.hora_incial.split(':').map(Number);
      const combinedDateTime = new Date(this.fecha_agendar);
      combinedDateTime.setHours(hours, minutes);
      return combinedDateTime + '';
    }
    return '';
  }

  calcularFechaFinal(): string {
    if (this.fecha_agendar && this.hora_incial) {
      const [hours, minutes] = this.hora_incial.split(':').map(Number); // Desglose de hora y minutos
      const fechaCombinada = new Date(this.fecha_agendar); // Copia de fecha_inicial
      fechaCombinada.setHours(hours, minutes); // Establece la hora y los minutos
      // Sumar 1 hora a la fecha combinada
      fechaCombinada.setHours(fechaCombinada.getHours() + 1);
      return fechaCombinada + '';
    }
    return '';
  }

  save() {
    // console.log(this.tipo_contratacion, this.selectedValue, this.id_empresa, this.estado_civil);
    if (!this.fecha_agendar || !this.hora_incial) {
      this.text_validation = "Inserte los datos faltantes";
      return;
    }
    let data = {
      fecha_inicial: this.getFechaHoraInicial(),
      fecha_final: this.calcularFechaFinal(),
      reagendar: true,
    };

    // console.log(fecha_completa_final);

    this.saludService.editSalud(data, this.id_cita_medica).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 200) {
        this.text_validation_success = "Se envió la notificación";
        this.getTableData();
        const modalElement = document.getElementById('add_event');
        if (modalElement) {
          const modal = new (window as any).bootstrap.Modal(modalElement); // Usar window para acceder a bootstrap
          modal.hide();
        }
      } else {
        this.text_validation = "Ocurrio un error al registra la notificación";
      }
    });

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
