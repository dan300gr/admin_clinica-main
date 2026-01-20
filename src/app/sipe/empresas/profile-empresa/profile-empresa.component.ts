import { Component } from '@angular/core';
import { EmpresasService } from '../service/empresas.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-profile-empresa',
  templateUrl: './profile-empresa.component.html',
  styleUrls: ['./profile-empresa.component.scss']
})
export class ProfileEmpresaComponent {
  public nombre_empresa: string = "";
  public rfc_empresa: string = "";
  public direccion_empresa: string = "";
  public url_maps: string = "";
  public ssd_wiffi: string = "";
  public pass_wiffi: string = "";
  public celular_empresa: string = "";
  public num_servicio_luz: string = "";
  public num_servicio_telefono: string = "";
  public foto: any;

  valid_form: boolean = false;
  valid_form_success: boolean = false;
  text_validation: any = null;

  empresa_id: any;

  // empresa_id: any;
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
      console.log(resp.empresa);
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
      this.foto = resp.empresa.imagen_logo;

    })
  }
}
