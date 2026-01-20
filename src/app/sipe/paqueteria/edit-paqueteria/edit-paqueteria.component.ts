import { Component } from '@angular/core';
import { PaqueteriaService } from '../service/paqueteria.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-edit-paqueteria',
  templateUrl: './edit-paqueteria.component.html',
  styleUrls: ['./edit-paqueteria.component.scss']
})
export class EditPaqueteriaComponent {

  public USER: any = localStorage.getItem("user");
  public user: any;
  public id_usuario: string = "";

  public selectedUser: any;
  public usuarios: any = [];
  public usuariosarray: string[] = [];

  public tipo_paqueteria: boolean = true;
  public calle_numero: string = "";
  public numero_interior: string = "";
  public colonia_barrio: string = "";
  public cp: string = "";
  public ciudad: string = "";
  public estado: string = "";
  public fecha_inicial: string = "";
  public hora_inicial: string = "";
  public nombre: string = "";
  public telefono: string = "";
  public email: string = "";
  public archivo: any;
  public descripcion: string = "";

  valid_form: boolean = false;
  valid_form_success: boolean = false;
  text_validation: any = null;

  public selectedNumin: boolean = false;
  public paqueteria_id: string = "";
  public pdfUrl: string = "";

  /* 1 ES ENTREGA, 2 ES RECOLECCIÓN */

  constructor(
    public PaqueteriaService: PaqueteriaService,
    public activedRoute: ActivatedRoute,
  ) { }
  ngOnInit(): void {
    // Initialization logic can go here
    this.activedRoute.params.subscribe((resp: any) => {
      // console.log(resp.id);
      this.paqueteria_id = resp.id;
    });
    this.showPaqueteria();
  }

  showPaqueteria() {
    this.PaqueteriaService.showPaqueteria(this.paqueteria_id).subscribe((resp: any) => {
      console.log(resp);

      // Procesar direccion_entrega si tiene 6 elementos separados por coma
      const direccionParts = (resp.reporte.direccion_entrega || '').split(', ');
      var direccionEntrega = [];
      if (direccionParts.length === 6) {
        this.selectedNumin = true;
        this.numero_interior = direccionParts[1].trim();
        direccionParts.splice(1, 1); // Elimina el elemento en el índice 2
        direccionEntrega = direccionParts;
      } else {
        direccionEntrega = direccionParts;
      }

      this.tipo_paqueteria = resp.reporte.tipo_paqueteria== "1" ? true : false;
      this.calle_numero = direccionEntrega[0];
      this.colonia_barrio = direccionEntrega[1];
      this.cp = direccionEntrega[2];
      this.ciudad = direccionEntrega[3];
      this.estado = direccionEntrega[4];
      this.fecha_inicial = new Date(resp.reporte.fecha_inicial).toISOString();
      this.hora_inicial = resp.reporte.hora_inicial;

      this.nombre = resp.reporte.nombre_destinatario;
      this.telefono = resp.reporte.telefono;
      this.email = resp.reporte.email;
      this.descripcion = resp.reporte.rolreporte.observaciones;

      console.log(direccionEntrega);

    })


  }

  save() {


    let formdata = new FormData();
    formdata.append("tipo_paqueteria", this.tipo_paqueteria ? "1" : "2");
    formdata.append("calle_numero", this.calle_numero);
    formdata.append("numero_interior", this.numero_interior);
    formdata.append("colonia_barrio", this.colonia_barrio);
    formdata.append("cp", this.cp);
    formdata.append("ciudad", this.ciudad);
    formdata.append("estado", this.estado);
    formdata.append("fecha_inicial", this.fecha_inicial);
    formdata.append("hora_inicial", this.hora_inicial);
    formdata.append("nombre", this.nombre);
    formdata.append("telefono", this.telefono);
    formdata.append("email", this.email);
    formdata.append("descripcion", this.descripcion);
    
    this.valid_form = false;
    console.log(formdata.get("calle_numero"));

    // descomentar cuando ya este el maps y la relación, condición para 'otros'
    formdata.forEach((value, key) => {
      if (!value && !(!this.selectedNumin && key === "numero_interior")) {
        this.valid_form = true;
        console.log(`${key} está vacío`);
        return; 
      }
    });
    if (this.valid_form) {
      return ;
    }
    this.valid_form_success = false;
    this.text_validation = null;
    this.PaqueteriaService.editPaqueteria(formdata, this.paqueteria_id).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.text_validation = resp.message_text;
        return;
      }

      this.tipo_paqueteria = true;
      this.fecha_inicial = "";
      this.calle_numero = "";
      this.colonia_barrio = "";
      this.cp = "";
      this.ciudad = "";
      this.estado = "";
      this.hora_inicial = "";
      this.nombre = "";
      this.telefono = "";
      this.email = "";
      this.archivo = null;
      this.descripcion = "";
      this.selectedUser = null;
      this.pdfUrl = "";
    });

  }

  disabled() {
    this.valid_form = false;
    this.valid_form_success = false;
    this.text_validation = null;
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
