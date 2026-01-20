import { Component, ViewChild  } from '@angular/core';
import { EmpresasService } from '../service/empresas.service';
import { ModalImagenComponent } from '../../../shared/modal-imagen/modal-imagen.component';


@Component({
  selector: 'app-add-empresa',
  templateUrl: './add-empresa.component.html',
  styleUrls: ['./add-empresa.component.scss']
})
export class AddEmpresaComponent {

  @ViewChild('modalImagen') modalImagen!: ModalImagenComponent;
  abrirModalImagen(imagen: string) {
    this.modalImagen.abrirModal(imagen);
  }


  public nombre_empresa: string = "";
  public rfc_empresa: string = "";
  public direccion_empresa: string = "";
  public url_maps: string = "";
  public ssd_wiffi: string = "";
  public pass_wiffi: string = "";
  public celular_empresa: string = "";
  public num_servicio_luz: string = "";
  public num_servicio_telefono: string = "";
  public id_ajustes: string = "1";
  public imagen_logo: any;
  public imagen_prev: any = "assets/img/user-06.jpg";

  valid_form: boolean = false;
  valid_form_success: boolean = false;
  text_validation: any = null;

  constructor(
    public empresaService: EmpresasService,
  ) {

  }
  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.

  }

  save() {

    this.valid_form = false;
    if (!this.nombre_empresa || !this.imagen_logo || !this.rfc_empresa) {
      this.valid_form = true;
      return;
    }

    let formdata = new FormData();
    formdata.append("nombre_empresa", this.nombre_empresa);
    formdata.append("rfc_empresa", this.rfc_empresa);
    formdata.append("direccion_empresa", this.direccion_empresa);
    formdata.append("url_maps", this.url_maps);
    formdata.append("ssd_wiffi", this.ssd_wiffi);
    formdata.append("pass_wiffi", this.pass_wiffi);
    formdata.append("celular_empresa", this.celular_empresa);
    formdata.append("num_servicio_luz", this.num_servicio_luz);
    formdata.append("num_servicio_telefono", this.num_servicio_telefono);
    formdata.append("imagen", this.imagen_logo);
    formdata.append("id_ajuste_sipe", this.id_ajustes);


    this.valid_form_success = false;
    this.text_validation = null;
    this.empresaService.storeEmpresa(formdata).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.text_validation = resp.message_text;
      }
      this.valid_form_success = true;
      this.nombre_empresa = "";
      this.rfc_empresa = "";
      this.direccion_empresa = "";
      this.url_maps = "";
      this.ssd_wiffi = "";
      this.pass_wiffi = "";
      this.celular_empresa = "";
      this.num_servicio_luz = "";
      this.num_servicio_telefono = "";
      this.imagen_logo = null;
      this.imagen_prev = null;
    });

  }

  loadFile($event: any) {
    if ($event.target.files[0].type.indexOf("image") < 0) {
      this.text_validation = "Solamente pueden ser archivos de tipo imagen";
      return;
    }
    this.text_validation = ""
    this.imagen_logo = $event.target.files[0];
    let reader = new FileReader();
    reader.readAsDataURL(this.imagen_logo);
    reader.onload = () => this.imagen_prev = reader.result;
  }

  disabled() {
    this.valid_form = false;
    this.valid_form_success = false;
    this.text_validation = null;
  }
}
