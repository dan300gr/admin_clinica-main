import { AfterViewInit, Component, ViewChild, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { VisitasService } from '../../visitas/service/visitas.service';
import { AddSalaComponent } from '../add-sala/add-sala.component';
interface data {
  name: string;
  value: string;
}
@Component({
  selector: 'app-add-sala-visitas',
  templateUrl: './add-visitas.component.html',
  styleUrls: ['./add-visitas.component.scss']
})
export class AddVisitasComponent implements AfterViewInit, OnChanges {
  @Input() datos_reporte_sala: {
    id_reporte_sala: string,
    fecha: string,
    hora: string 
  } = { id_reporte_sala: '', fecha: '', hora: '' };
  id_reporte_sala: string = '';
  

  private readonly _currentDate = new Date();
  readonly minDate = new Date(this._currentDate.getFullYear(), this._currentDate.getMonth(), this._currentDate.getDate());
  readonly maxDate = new Date(this._currentDate.getFullYear(), this._currentDate.getMonth() + 1, this._currentDate.getDate() + 15);

  public USER: any = localStorage.getItem("user");
  public user: any;
  public id_usuario: string = "";

  public motivo: string = "";
  public fecha_visita: string = "";
  public nombre_visita: string = "";
  public estacionamiento: string = "2";
  public id_proveedor: string = "";
  public hora_visita: string = "";
  public fecha_completa: string = "";
  public descripcion: string = "";
  public cantidad: number = 1;

  public proveedores: any = [];

  valid_form: boolean = false;
  valid_form_success: boolean = false;
  text_validation: any = null;

  constructor(
    public VisitaService: VisitasService,
  ) {
    let USER = localStorage.getItem("user");
    this.user = JSON.parse(USER ? USER : '');
    this.id_usuario = this.user.id;
  }
  ngAfterViewInit(): void {
  }
  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    this.VisitaService.listConfig().subscribe((resp: any) => {
      console.log(resp.proveedor);
      this.proveedores = resp.proveedor.data;
    })
  }

  ngOnChanges(changes: SimpleChanges) {
    // if (changes['datos_reporte_sala'] && changes['datos_reporte_sala'].currentValue) {
      const currentValue = changes['datos_reporte_sala'].currentValue;
      // if (currentValue.fecha) {
        // this.id_reporte_sala = currentValue.id_reporte_sala;
        this.fecha_visita = currentValue.fecha;
        this.hora_visita = currentValue.hora;
      // }
    // }
  }

  validformdata(){
    let formdata = new FormData();
    formdata.append("motivo_visita", this.motivo);
    formdata.append("fecha_visita", this.fecha_completa);
    formdata.append("hora_visita", this.hora_visita);
    formdata.append("nombre_visita", this.nombre_visita);
    formdata.append("estacionamiento_visita", this.estacionamiento);
    formdata.append("id_proveedor", this.id_proveedor);
    formdata.append("id_usuario", this.id_usuario);
    formdata.append("cantidad", this.estacionamiento == '2' ? this.cantidad+'' : '0');
    formdata.append("id_reporte_sala", this.datos_reporte_sala['id_reporte_sala']);
    formdata.append("descripcion", this.descripcion);
    
    this.valid_form = false;
    formdata.forEach((value, key) => {//fecha, vacaciones, true
      if (!value && key != 'id_proveedor') { // la descripción por ahora si es obligatoria
        this.valid_form = true;
        console.log(`${key} está vacío`);
      }
    });

    if (this.valid_form) return false; 
    
    return formdata;
  }

  save() {
    console.log(this.id_reporte_sala);
    console.log(this.datos_reporte_sala['id_reporte_sala']);
    // return;
    
    if (this.datos_reporte_sala['id_reporte_sala'] == '') return;

    this.valid_form = false;
    if (!this.motivo || !this.fecha_visita || !this.nombre_visita || !this.estacionamiento || !this.id_proveedor) {
      this.valid_form = true;
      return;
    }

    this.fecha_completa = this.getFechaHoraInicial();

    console.log(this.id_proveedor);

    let formdata = this.validformdata();
    
    if (this.valid_form) return; 


    this.valid_form_success = false;
    this.text_validation = null;
    this.VisitaService.storeVisita(formdata).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.text_validation = resp.message_text;
      }

      this.valid_form_success = true;
      
      this.motivo = "";
      this.fecha_visita = "";
      this.nombre_visita = "";
      this.estacionamiento = "";
      this.cantidad = 0;
      this.descripcion = "";

    });

  }


  disabled() {
    this.valid_form = false;
    this.valid_form_success = false;
    this.text_validation = null;
  }

  validarHora() {

    const [horas, minutos] = this.hora_visita.split(':').map(Number);
    if (horas < 9 || horas > 18 || (horas === 18 && minutos > 0)) {
      // Si la hora está fuera del rango, puedes restablecerla o mostrar un mensaje
      // alert('Por favor, selecciona una hora entre las 9:00 y las 18:00.');
      this.text_validation = 'Por favor, selecciona una hora entre las 9:00 y las 18:00.';
      this.hora_visita = '';  // Opcionalmente, restablece la hora
    }
  }

  filtrarFechas = (fecha: Date | null): boolean => {
    const day = (fecha || new Date()).getDay();
    // Devuelve true para habilitar los días que no son sábado (6) o domingo (0)
    return day !== 0 && day !== 6;
  };

  getFechaHoraInicial(): string {
    if (this.fecha_visita && this.hora_visita) {
      const [hours, minutes] = this.hora_visita.split(':').map(Number);
      const combinedDateTime = new Date(this.fecha_visita);
      combinedDateTime.setHours(hours, minutes);
      return combinedDateTime + '';
    }
    return '';
  }

}

