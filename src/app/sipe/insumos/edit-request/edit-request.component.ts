import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { InsumosService } from '../service/insumos.service';
import { SalaService } from '../../sala/service/sala.service';
import { MatSelectChange } from '@angular/material/select';

@Component({
  selector: 'app-edit-request',
  templateUrl: './edit-request.component.html',
  styleUrls: ['./edit-request.component.scss']
})
export class EditRequestComponent {
  public selectedId: string = "";
  public observacion: string = "";
  public insumos_config: any[] = [];
  public insumoCantidad: any;
  public tipo_inventario: string = '';
  public fecha_inicial: string = "";
  public hora_inicial: string = "";
  public hora_final: string = "";

  public text_validation: string | null = null;
  public valid_form_success: any;
  public valid_form: boolean | null = null;

  cargando: boolean = true;
  max = 0;
  extraccion_id: any;

  constructor(
    private extraccionService: InsumosService,
    private salaService: SalaService,
    public activedRoute: ActivatedRoute,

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

      this.tipo_inventario = resp.reporte.objetos_sustraidos.data[0].resguardo.objeto_inventario.categoria;
      this.selectedId = resp.reporte.objetos_sustraidos.data[0].resguardo.objeto_inventario.id_inventario_insumo;
      this.observacion = resp.reporte.observaciones_extraccion;
      this.insumoCantidad = resp.reporte.objetos_sustraidos.data[0].cantidad;
      this.max = this.insumos_config.find((element) => element.id_inventario_insumo === this.selectedId)?.cantidad || 0;
    });

  }

  config() {
    
    this.salaService.listConfig().subscribe((resp: any) => {
      console.log(resp.insumos);
      // this.selectedId = resp.insumos[0].nombre_insumo;
      this.insumos_config = resp.insumos;
      this.cargando = false; // Ya llegó el valor
    }, error => {
      this.cargando = false; // También ocultar el spinner si hay error
    });

  }

  onInsumoSelected(event: MatSelectChange) {
    // this.insumos[i] = event.target.value;
    console.log(event.value);
    const selected = this.insumos_config.find((element: any) => element.id_inventario_insumo == event.value);
    console.log(selected);
    this.max = selected ? selected.cantidad : 0;
    this.selectedId = selected.id_reporte_resguardo;
    console.log(`Insumo seleccionado: ${this.selectedId}`);
    console.log(`Cantidad máxima: ${this.max}`);


  }
  
  save() {
    if (this.insumoCantidad > this.max){
      this.text_validation = `stock insuficiente, hay ${this.max} existentes`;
      return;
    }

    let formdata = new FormData();
    formdata.append("tipo_inventario", this.tipo_inventario || "");
    formdata.append("insumo_id", this.selectedId);
    formdata.append("observacion", this.observacion);
    formdata.append("cantidad", this.insumoCantidad);
    // formdata.append("fecha_inicial", this.fecha_inicial);
    // formdata.append("hora_inicial", this.hora_inicial);
    // formdata.append("hora_final", this.hora_final);

    this.valid_form = false;

    formdata.forEach((value, key) => {
      if (!value) {
        this.valid_form = true;
        console.log(`${key} está vacío`);
      }
    });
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
    this.tipo_inventario = '';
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
