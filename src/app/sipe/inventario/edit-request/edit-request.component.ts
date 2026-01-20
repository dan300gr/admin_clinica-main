import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { InsumosService } from '../../insumos/service/insumos.service';
import { MatSelectChange } from '@angular/material/select';
import { ListInventarioService } from '../list-inventario/service/list-inventario.service';

@Component({
  selector: 'app-edit-request',
  templateUrl: './edit-request.component.html',
  styleUrls: ['./edit-request.component.scss']
})
export class EditRequestComponent {
  public selectedId: string = "";
  public observacion: string = "";
  public archivo_config: any[] = [];
  public insumoCantidad: any;
  public fecha_inicial: string = "";
  public hora_inicial: string = "";
  public hora_final: string = "";

  public text_validation: string | null = null;
  public valid_form_success: any;
  public valid_form: boolean | null = null;

  cargando: boolean = true;
  extraccion_id: any;


  constructor(
    private extraccionService: InsumosService,
    public activedRoute: ActivatedRoute,
    public InventarioServices: ListInventarioService,

  ) {

  }
  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    this.activedRoute.params.subscribe((resp: any) => {
      // console.log(resp.id);
      this.extraccion_id = resp.id;
    });
    this.config();
    this.showData();

  }

  showData() {
    this.extraccionService.showExtraccion(this.extraccion_id).subscribe((resp: any) => {
      console.log(resp);

      this.selectedId = resp.reporte.objetos_sustraidos.data[0].id_objeto_inventario;
      this.observacion = resp.reporte.observaciones_extraccion;
      this.insumoCantidad = resp.reporte.objetos_sustraidos.data[0].cantidad;
    });

  }

  config() {

    this.InventarioServices.listaAchivo().subscribe((resp: any) => {

      console.log(resp.archivo.data);

      this.archivo_config = resp.archivo.data;

    });

  }

  onInsumoSelected(event: MatSelectChange) {
    // this.insumos[i] = event.target.value;
    console.log(event.value);
    const selected = this.archivo_config.find((element: any) => element.id_inventario_insumo == event.value);
    console.log(selected);
    this.selectedId = selected.id_reporte_resguardo;
    console.log(`Insumo seleccionado: ${this.selectedId}`);


  }

  save() {
   

    let formdata = new FormData();
    formdata.append("insumo_id", this.selectedId);
    formdata.append("observacion", this.observacion);
    formdata.append("cantidad", "1");
    // formdata.append("fecha_inicial", this.fecha_inicial);
    // formdata.append("hora_inicial", this.hora_inicial);
    // formdata.append("hora_final", this.hora_final);

    this.valid_form = false;

    // formdata.forEach((value, key) => {
      if (!formdata.get("insumo_id")) {
        this.valid_form = true;
        console.log(` está vacío`);
      }
    // });
    if (this.valid_form) return;

    this.valid_form_success = false;
    this.text_validation = null;
    this.extraccionService.editExtraccion(formdata, this.extraccion_id).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.text_validation = resp.message_text;
        return;
      }
      this.valid_form_success = true;
    });

    // Limpiar las propiedades del formulario después de guardar
    this.selectedId = "";
    this.observacion = "";
    this.insumoCantidad = null;
    this.fecha_inicial = "";
    this.hora_inicial = "";
    this.hora_final = "";
  }



  disabled() {
    this.valid_form = false;
    this.valid_form_success = false;
    this.text_validation = null;
  }
}
