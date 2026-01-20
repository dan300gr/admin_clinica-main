import { Component } from '@angular/core';
import { VisitasService } from '../service/visitas.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-edit-proovedor',
  templateUrl: './edit-proovedor.component.html',
  styleUrls: ['./edit-proovedor.component.scss']
})
export class EditProovedorComponent {

  public giro_proveedor: string = "";
  public telefono_proveedor: string = "";
  public observaciones_proveedor: string = "";

  valid_form: boolean = false;
  valid_form_success: boolean = false;
  text_validation: any = null;

  // public selectedValue !: string;

  public proveedor_id: any;


  constructor(
    public visitasService: VisitasService,
    public activedRoute: ActivatedRoute,

  ) { }

  ngOnInit(): void {
    this.activedRoute.params.subscribe((resp: any) => {
      this.proveedor_id = resp.id;
      console.log(resp.id);

    });

    this.visitasService.listConfig().subscribe((resp: any) => {
      console.log(resp.proveedor);
    })

    this.showProveedor();
  }

  showProveedor() {
    this.visitasService.showProovedor(this.proveedor_id).subscribe((resp: any) => {

      console.log(resp);

      this.giro_proveedor = resp.proveedor.giro_proveedor;
      this.telefono_proveedor = resp.proveedor.telefono_proveedor;
      this.observaciones_proveedor = resp.proveedor.observaciones_proveedor;

      // this.sala = resp.visita.sala;

      console.log(this.giro_proveedor);

    })
  }

  save() {
    let formdata = new FormData();

    // console.log(this.estacionamiento);

    formdata.append("giro_proveedor", this.giro_proveedor);
    formdata.append("telefono_proveedor", this.telefono_proveedor);
    formdata.append("observaciones_proveedor", this.observaciones_proveedor);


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

    this.visitasService.editProovedor(formdata, this.proveedor_id).subscribe((resp: any) => {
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
