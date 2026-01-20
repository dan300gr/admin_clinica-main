import { Component } from '@angular/core';
import { PoliticasService } from '../service/politicas.service';
import { ActivatedRoute } from '@angular/router';


@Component({
  selector: 'app-edit-politicas',
  templateUrl: './edit-politicas.component.html',
  styleUrls: ['./edit-politicas.component.scss']
})
export class EditPoliticasComponent {
  text_validation_success: any = null;
  text_validation: any = null;

  public USER: any = localStorage.getItem("user");
  public user: any;
  public id_usuario: string = "";

  public id_politica: string = "";

  public version: string = "";
  public titulo_politica: string = "";
  public id_directivo_area: string = "";
  public departamento: string = "";
  public estado_politica: number = 1;
  public ruta_archivo: any = "";
  pdfUrl: string | null = null;
  public archivo: any = "";

  areas: any = [];

  constructor(
    public PoliticaServices: PoliticasService,
    public activedRoute: ActivatedRoute,

  ) {
    // Formato 'YYYY-MM-DD'
    let USER = localStorage.getItem("user");
    this.user = JSON.parse(USER ? USER : '');
    this.id_usuario = this.user.id;
    // console.log(this.id_usuario);

  }

  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    this.PoliticaServices.listConfig().subscribe((resp: any) => {
      console.log(resp);
      this.areas = new Set(resp.areas.map((item: any) => item.area));
    })


    this.activedRoute.params.subscribe((resp: any) => {
      // console.log(resp.id);
      this.id_politica = resp.id;
    });
    this.showPolitica();
  }

  showPolitica() {
    this.PoliticaServices.showPoliticas(this.id_politica).subscribe((resp: any) => {
      console.log(resp);

      this.version = resp.politica.version;
      this.titulo_politica = resp.politica.titulo_politica;
      this.departamento = resp.politica.departamento;
      this.ruta_archivo = resp.politica.ruta_archivo;
      this.pdfUrl = resp.politica.ruta_archivo;
      // console.log(resp.usuario.fecha_ingreso, this.fecha_nacimiento,this.fecha_ingreso);
    })
  }

  save() {

    this.text_validation = false;

    let formdata = new FormData();
    formdata.append("titulo_politica", this.titulo_politica);
    formdata.append("version", this.version);
    formdata.append("id_responsable_politica", this.id_usuario);
    formdata.append("area", this.departamento);
    formdata.append("estado_politica", this.estado_politica + '');
    formdata.append("archivo", this.ruta_archivo);

    formdata.forEach((value, key) => {//fecha, vacaciones, true
      if (!value && !(key === "id_usuario" || key === "estado_politica")) {
        this.text_validation = "Faltan campos por ingresar!";
        console.log(`${key} está vacío`);
        return;
      }
    });

    this.text_validation = null;
    this.PoliticaServices.editPoliticas(formdata, this.id_politica).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.text_validation = resp.message_text;
      }
      this.text_validation_success = "Se Guardo con exitó el comunciado!";

      this.titulo_politica = "";
      this.version = "";
      this.departamento = "";
      this.ruta_archivo = ""
      this.pdfUrl = null;
    });
    // console.log(this.fecha_inicial);
  }

  loadFile($event: any) {
    const file = $event.target.files[0];
    if ($event.target.files[0].type !== "application/pdf") {
      this.text_validation = "Solamente pueden ser archivos de tipo PDF";
      this.ruta_archivo = null;
      return;
    }
    this.text_validation = null;
    // Procesar el archivo PDF aquí
    // Generar una URL temporal para el archivo PDF
    const fileURL = URL.createObjectURL(file);
    this.pdfUrl = fileURL;
    this.ruta_archivo = $event.target.files[0];
  }

  disabled() {
    this.text_validation_success = null;
    this.text_validation = null;
  }

  openPdf(archivo: any) {
    if (archivo) {
      window.open(archivo, '_blank');
    }
  }

}
