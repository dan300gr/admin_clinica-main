import { Component } from '@angular/core';
import { EmpresasService } from '../service/empresas.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-edit-empresa',
  templateUrl: './edit-empresa.component.html',
  styleUrls: ['./edit-empresa.component.scss']
})
export class EditEmpresaComponent {
  public nombre_empresa: string = "";
  public rfc_empresa: string = "";
  public direccion_empresa: string = "";
  public url_maps: string = "";
  public ssd_wiffi: string = "";
  public pass_wiffi: string = "";
  public celular_empresa: string = "";
  public num_servicio_luz: string = "";
  public num_servicio_telefono: string = "";
  public imagen_logo: any;
  public imagen_prev: any = "assets/img/user-06.jpg";

  valid_form: boolean = false;
  valid_form_success: boolean = false;
  text_validation: any = null;

  empresa_id: any;
  constructor(
    public empresaService: EmpresasService,
    public activedRoute: ActivatedRoute,

  ) {

  }
  ngOnInit(): void {
    this.activedRoute.params.subscribe((resp: any) => {
      // console.log(resp.id);
      this.empresa_id = resp.id;
    });

    this.showEmpresa();

  }

  showEmpresa() {
    this.empresaService.showEmpresas(this.empresa_id).subscribe((resp: any) => {
      // console.log(resp);
      this.nombre_empresa = resp.empresa.nombre_empresa;
      this.rfc_empresa = resp.empresa.rfc_empresa;
      this.direccion_empresa = resp.empresa.direccion_empresa;
      this.url_maps = resp.empresa.url_maps;
      this.ssd_wiffi = resp.empresa.ssd_wiffi;
      this.pass_wiffi = resp.empresa.pass_wiffi;
      this.celular_empresa = resp.empresa.celular_empresa;
      this.num_servicio_luz = resp.empresa.num_servicio_luz;
      this.num_servicio_telefono = resp.empresa.num_servicio_telefono;
      // this.imagen_logo = resp.empresa.imagen_logo;
      this.imagen_prev = resp.empresa.imagen_logo;

    })
  }

  save() {
    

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

    // console.log('los dis');
    this.valid_form = false;

    formdata.forEach((value, key) => {
      if (!value) {
        this.valid_form = true;
        console.log(`${key} está vacío`);
        return;
      }
    });

    if(this.imagen_logo){
      formdata.append("imagen", this.imagen_logo);
    }

    this.valid_form_success = false;
    this.text_validation = null;
    this.empresaService.editEmpresa(formdata, this.empresa_id).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.text_validation = resp.message_text;
        return;
      }
      this.valid_form_success= true;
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


