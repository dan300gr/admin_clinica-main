import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NominasService } from '../service/nominas.service';

@Component({
  selector: 'app-edit-nomina',
  templateUrl: './edit-nomina.component.html',
  styleUrls: ['./edit-nomina.component.scss']
})
export class EditNominaComponent {
  valid_form: boolean = false;
  valid_form_success: boolean = false;
  text_validation: any = null;

  public foto: string = "";
  public name: string = "";
  public email: string = "";
  public id_usuario: string = "";

  public departamento: string = "";
  public puesto: string = "";
  public role: string = "";
  public empresa: string = "";

  // public id_usuario: string = "";
  public folio_nomina: string = "";
  public archivo_nomina: any;
  // public usuarios: any = [];
  // public usuariosarray: string[] = [];
  // public selected: any;


  pdfUrl: string | null = null;


  nomina_id: any;
  constructor(
    public nominasService: NominasService,
    public activedRoute: ActivatedRoute,

  ) {

  }
  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    this.activedRoute.params.subscribe((resp: any) => {
      // console.log(resp.id);
      this.nomina_id = resp.id;
    });

    this.showIlustracion();

  }

  showIlustracion() {
    this.nominasService.showNomina(this.nomina_id).subscribe((resp: any) => {
      console.log(resp.nomina.archivo_nomina);


      this.folio_nomina = resp.nomina.folio_nomina;
      this.archivo_nomina = resp.nomina.archivo_nomina;

      this.foto = resp.nomina.foto;
      this.name = resp.nomina.name;
      this.email = resp.nomina.email;
      this.id_usuario = resp.nomina.id_usuario;

      this.departamento = resp.nomina.departamento;
      this.puesto = resp.nomina.puesto;
      this.role = resp.nomina.role;
      this.empresa = resp.nomina.empresa;


    })
  }

  abrirPDF(url: string): void {
    window.open(url, '_blank');
  }

  save() {
    // console.log(this.archivo_nomina);
    // return;

    let formdata = new FormData();
    formdata.append("folio_nomina", this.folio_nomina);
    formdata.append("archivo", this.archivo_nomina);

    // console.log('los dis');
    this.valid_form = false;

    formdata.forEach((value, key) => {
      if (!value) {
        this.valid_form = true;
        console.log(`${key} está vacío`);
        return;
      }
    });

    this.valid_form_success = false;
    this.text_validation = null;
    this.nominasService.editNomina(formdata, this.nomina_id).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.text_validation = resp.message_text;
        return;
      }
      this.valid_form_success = true;

    });

  }

  loadFile($event: any) {
    if (!$event.target.files || $event.target.files.length === 0) {
      // this.text_validation = "No se ha seleccionado ningún archivo";
      // this.archivo_nomina = null;
      return;
    }
    const file = $event.target.files[0];
    if ($event.target.files[0].type !== "application/pdf") {
      this.text_validation = "Solamente pueden ser archivos de tipo PDF";
      this.archivo_nomina = null;
      return;
    }

    // console.log($event.target.name);

    this.text_validation = null;
    // Procesar el archivo PDF aquí
    // Generar una URL temporal para el archivo PDF
    const fileURL = URL.createObjectURL(file);
    // switch ($event.target.name) {
    // case "archivo_nomina":
    this.pdfUrl = fileURL;
    this.archivo_nomina = $event.target.files[0];
    //     break;
    //   case "archivo_nomina2":
    //     this.pdfUrl2 = fileURL;
    //     this.archivo_nomina2 = $event.target.files[0];
    //     break;
    //   case "archivo_nomina3":
    //     this.pdfUrl3 = fileURL;
    //     this.archivo_nomina3 = $event.target.files[0];
    //     break;
    //   case "archivo_nomina4":
    //     this.pdfUrl4 = fileURL;
    //     this.archivo_nomina4 = $event.target.files[0];
    //     break;
    //   default:
    //     break;
    // }
  }

  openPdf(archivo: any) {
    if (archivo) {
      window.open(archivo, '_blank');
    }
  }

  disabled() {
    this.valid_form = false;
    this.valid_form_success = false;
    this.text_validation = null;
  }
}
