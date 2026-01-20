import { Component } from '@angular/core';
import { PaqueteriaService } from '../service/paqueteria.service';
import { FormControl } from '@angular/forms';
import { Observable, of } from 'rxjs';
import { map, startWith, debounceTime } from 'rxjs/operators';
import { MatTableDataSource } from '@angular/material/table';
import { Data } from '@angular/router';

@Component({
  selector: 'app-add-paqueteria',
  templateUrl: './add-paqueteria.component.html',
  styleUrls: ['./add-paqueteria.component.scss']
})
export class AddPaqueteriaComponent {
  dataSource!: MatTableDataSource<any>;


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
  public pdfUrl: string = "";

  /* 1 ES ENTREGA, 2 ES RECOLECCIÓN */

  constructor(
    public PaqueteriaService: PaqueteriaService,
  ) {

    let USER = localStorage.getItem("user");
    this.user = JSON.parse(USER ? USER : '');
    this.id_usuario = this.user.id;
    console.log(this.fecha_inicial);

  }

  ngOnInit(): void {

    this.PaqueteriaService.listConfig().subscribe((resp: any) => {

      this.usuarios = resp.usuarios.data
      console.log(resp.usuarios.data);

      this.dataSource = new MatTableDataSource<any>(this.usuarios);

      this.usuarios.forEach((item: any) => {

        this.usuariosarray.push(item.id + ' ' + item.name + ' ' + item.app_paterno + ' ' + item.app_materno + ' ' + item.puesto);
        console.log(item.puesto);

      });

      console.log(this.usuarios);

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
    formdata.append("archivo", this.archivo);
    formdata.append("descripcion", this.descripcion);
    
    formdata.append("id_usuario", this.id_usuario);
    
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
    this.PaqueteriaService.storePaqueteria(formdata).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.text_validation = resp.message_text;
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
      this.id_usuario = "";

    });
  }



  disabled() {
    this.valid_form = false;
    this.valid_form_success = false;
    this.text_validation = null;
  }

  loadFile($event: any) {
    const file = $event.target.files[0];
    if ($event.target.files[0].type !== "application/pdf") {
      this.text_validation = "Solamente pueden ser archivos de tipo PDF";
      this.archivo = null;
      return;
    }

    // console.log($event.target.name);

    this.text_validation = null;
    // Procesar el archivo PDF aquí
    // Generar una URL temporal para el archivo PDF
    const fileURL = URL.createObjectURL(file);
    this.pdfUrl = fileURL;
    this.archivo = $event.target.files[0];
  }

  openPdf(archivo: any) {
    if (archivo) {
      window.open(archivo, '_blank');
    }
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
