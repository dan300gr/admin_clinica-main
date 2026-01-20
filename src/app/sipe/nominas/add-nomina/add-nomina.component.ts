import { Component } from '@angular/core';
import { NominasService } from '../service/nominas.service';
import { FormControl } from '@angular/forms';
import { Observable } from 'rxjs';
import { map, startWith, debounceTime } from 'rxjs/operators';
import { MatTableDataSource } from '@angular/material/table';

interface data {
  value: string;
}
@Component({
  selector: 'app-add-nomina',
  templateUrl: './add-nomina.component.html',
  styleUrls: ['./add-nomina.component.scss']
})
export class AddNominaComponent {

  dataSource!: MatTableDataSource<any>;
  public id_usuario: string = "";
  public folio_nomina: string = "";
  public anidar1: boolean = false;
  public anidar2: boolean = false;
  public anidar3: boolean = false;
  public usuarios: any = [];
  public usuariosarray: string[] = [];
  public selectedUser: any;


  pdfUrl: string | null = null;
  pdfUrl2: string | null = null;
  pdfUrl3: string | null = null;
  pdfUrl4: string | null = null;

  public archivo_nomina: any;
  public archivo_nomina2: any;
  public folio_nomina2: string = "";
  public archivo_nomina3: any;
  public folio_nomina3: string = "";
  public archivo_nomina4: any;
  public folio_nomina4: string = "";

  text_validation_success: any = null;
  text_validation: any = null;

  control = new FormControl();

  filcountries!: Observable<{ id: number, name: string, app_paterno: string, app_materno: string }[]>;
  constructor(
    public nominaService: NominasService,
  ) {

  }

  ngOnInit(): void {
    this.nominaService.listConfig().subscribe((resp: any) => {
      this.usuarios = resp.usuarios.data
      // console.log(resp.usuarios.data);

      this.dataSource = new MatTableDataSource<any>(this.usuarios);

      this.usuarios.forEach((item: any) => {
        this.usuariosarray.push(item.id + ' ' + item.name + ' ' + item.app_paterno + ' ' + item.app_materno);
      });
    })
    // console.log(this.usuariosarray);

    this.filcountries = this.control.valueChanges.pipe(
      debounceTime(500),
      startWith(''),
      map(val => this._filter(val))
    );

  }

  private _filter(val: string): { id: number, name: string, app_paterno: string, app_materno: string }[] {
    // console.log(this.filcountries);
    const formatval = val.toLowerCase();
    return this.usuarios.filter((usuario: any) => (usuario.name.toLowerCase().indexOf(formatval) === 0
      || usuario.app_paterno.toLowerCase().indexOf(formatval) === 0
      || usuario.app_materno.toLowerCase().indexOf(formatval) === 0));
  }

  onOptionSelected(event: any) {
    const selectedId = event.option.value;
    this.selectedUser = this.usuarios.find((user: any) => user.id === selectedId) || null;
    // console.log(this.selectedUser);

  }

  save() {
    // console.log(this.anidar1);
    // console.log(this.id_usuario, this.folio_nomina, this.archivo_nomina);

    this.text_validation = false;
    if (!this.id_usuario || !this.folio_nomina || !this.archivo_nomina) {
      this.text_validation = " Debes tener todos los datos completados";
      return;
    }

    let formdata = new FormData();
    formdata.append("id_usuario", this.id_usuario);
    formdata.append("folio_nomina", this.folio_nomina);
    formdata.append("archivo", this.archivo_nomina);


    this.text_validation = null;
    this.nominaService.storeNomina(formdata).subscribe((resp: any) => {
      // console.log(resp);
      if (resp.message == 403) {
        this.text_validation = resp.message_text;
      }
      this.text_validation_success = "Se Guardo el pdf con exito!";

      this.folio_nomina = "";
      this.archivo_nomina = null;
      this.pdfUrl = null;
    });

    if (this.anidar1) {
      formdata.delete("folio_nomina");
      formdata.delete("archivo");
      formdata.append("folio_nomina", this.folio_nomina2);
      formdata.append("archivo", this.archivo_nomina2);

      this.nominaService.storeNomina(formdata).subscribe((resp: any) => {
        // console.log(resp);
        if (resp.message == 403) {
          this.text_validation = resp.message_text;
        }
        this.text_validation_success = "Se Guardo con exito segundo pdf!";

        this.anidar1 = false;
        this.folio_nomina2 = "";
        this.archivo_nomina2 = null;
        this.pdfUrl2 = null;


      });
    }

    if (this.anidar2) {
      formdata.delete("folio_nomina");
      formdata.delete("archivo");
      formdata.append("folio_nomina", this.folio_nomina3);
      formdata.append("archivo", this.archivo_nomina3);

      this.nominaService.storeNomina(formdata).subscribe((resp: any) => {
        // console.log(resp);
        if (resp.message == 403) {
          this.text_validation = resp.message_text;
        }
        this.text_validation_success = "Se Guardo con exito  tercer pdf!";

        this.anidar2 = false;
        this.folio_nomina3 = "";
        this.archivo_nomina3 = null;
        this.pdfUrl3 = null;
      });
    }

    if (this.anidar3) {
      formdata.delete("folio_nomina");
      formdata.delete("archivo");
      formdata.append("folio_nomina", this.folio_nomina4);
      formdata.append("archivo", this.archivo_nomina4);

      this.nominaService.storeNomina(formdata).subscribe((resp: any) => {
        // console.log(resp);
        if (resp.message == 403) {
          this.text_validation = resp.message_text;
        }
        this.text_validation_success = "Se Guardo con exito el cuarto pdf!";

        this.anidar3 = false;
        this.folio_nomina4 = "";
        this.archivo_nomina4 = null;
        this.pdfUrl4 = null;
      });
    }

    
  }

  loadFile($event: any) {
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
    switch ($event.target.name) {
      case "archivo_nomina":
        this.pdfUrl = fileURL;
        this.archivo_nomina = $event.target.files[0];
        break;
      case "archivo_nomina2":
        this.pdfUrl2 = fileURL;
        this.archivo_nomina2 = $event.target.files[0];
        break;
      case "archivo_nomina3":
        this.pdfUrl3 = fileURL;
        this.archivo_nomina3 = $event.target.files[0];
        break;
      case "archivo_nomina4":
        this.pdfUrl4 = fileURL;
        this.archivo_nomina4 = $event.target.files[0];
        break;
      default:
        break;
    }
  }

  openPdf(archivo: any) {
    if (archivo) {
      window.open(archivo, '_blank');
    }
  }

  disabled() {
    this.text_validation_success = null;
    this.text_validation = null;
  }
}


