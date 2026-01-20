import { Component } from '@angular/core';
import { InventarioService } from '../service/inventario.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-edit-bodega',
  templateUrl: './edit-bodega.component.html',
  styleUrls: ['./edit-bodega.component.scss']
})
export class EditBodegaComponent {
  public nombre_bodega: string = "";
  public tipo_bodega: string = "";
  public observaciones_bodega: string = "";
  public id_empresa: string = "";
  
  public nombre_empresa: string = "";
  public empresas: any = [];

  valid_form: boolean = false;
  valid_form_success: boolean = false;
  text_validation: any = null;

  public selectedValue !: string;

  bodega_id: any;
  constructor(
    public BodegaService: InventarioService,
    public activedRoute: ActivatedRoute,

  ) {

  }
  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    this.activedRoute.params.subscribe((resp: any) => {
      // console.log(resp.id);
      this.bodega_id = resp.id;
    });

    this.showIlustracion();

    
    this.BodegaService.listConfigBodega().subscribe((resp: any) => {
      console.log(resp);
      // this.roles=resp.roles;
      this.empresas = resp.empresas
    })

  }

  showIlustracion() {
    this.BodegaService.showBodega(this.bodega_id).subscribe((resp: any) => {
      console.log(resp);



      this.nombre_empresa = resp.Inventario.nombre_empresa;
      this.nombre_bodega = resp.Inventario.nombre_bodega;
      this.tipo_bodega = resp.Inventario.tipo_bodega;
      this.observaciones_bodega = resp.Inventario.descripcion_bodega;
      this.id_empresa = resp.Inventario.id_empresa;


    })
  }

  save() {
    // console.log(this.archivo_nomina);
    // return;

    let formdata = new FormData();
    formdata.append("nombre_bodega", this.nombre_bodega);
    formdata.append("tipo_bodega", this.tipo_bodega);
    formdata.append("observaciones_bodega", this.observaciones_bodega);
    formdata.append("id_empresa", this.id_empresa);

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
    this.BodegaService.editBodega(formdata, this.bodega_id).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.text_validation = resp.message_text;
        return;
      }
      this.valid_form_success = true;

    });

  }

  disabled() {
    this.valid_form = false;
    this.valid_form_success = false;
    this.text_validation = null;
  }
}
