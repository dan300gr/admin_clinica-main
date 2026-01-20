import { Component } from '@angular/core';
import { InventarioService } from '../service/inventario.service';
import { ActivatedRoute } from '@angular/router';
import { ListInventarioService } from '../list-inventario/service/list-inventario.service';


@Component({
  selector: 'app-edit-inventario',
  templateUrl: './edit-inventario.component.html',
  styleUrls: ['./edit-inventario.component.scss']
})
export class EditInventarioComponent {
  public tipo_resguardo_select: string = "";

  public imagen: any;
  public imagen_prev: any = "assets/img/user-06.jpg";

  //rol reporte
  // public USER: any = localStorage.getItem("user");
  // public user: any;
  // public id_usuario: string = "";
  // public estado_reporte: string = "1";
  // public fecha_inicial: string = "";
  // public hora_inicial: string = "";

  public observaciones: string = "";

  // public tipo_rol_reporte: string = "inventario";


  public id_bodega: string = "";

  valid_form: boolean = false;
  valid_form_success: boolean = false;
  text_validation: any = null;
  
  //Archivos
  
  public nombre_caja: string = "";
  public titulo_archivo: string = "";
  public fecha_entrega_archivo: string = "";
  public folio_carpeta: string = "";
  public area_documento: string = "";

  //Equipo de computo
  
  public marca_equipo: string = "";
  public modelo_equipo: string = "";
  public serie_equipo: string = "";
  public tipo_equipo: string = "";
  public fecha_entrega_equipo: string = "";
  public descripcion_equipo: string = "";
  
  //insumos

  public articulo_insumos: string = "";
  public cantidad_insumos: string = "";
  public fecha_compra_insumos: string = "";
  public descripcion_insumos: string = "";
  public categoria: string = "";
  //Mobiliario

  public nombre_mobiliario: string = "";
  public modelo_mobiliario: string = "";
  // public serie_mobiliario: string = "";
  public fecha_entrega_mobiliario: string = "";
  public descripcion_mobiliario: string = "";

  inventario_id: any;
  constructor(
    public ListInventarioService: ListInventarioService,
    public InventarioService: InventarioService,
    public activedRoute: ActivatedRoute,

  ) { }

  ngOnInit(): void {
    this.activedRoute.params.subscribe((resp: any) => {
      this.inventario_id = resp.id;
      console.log(resp.id);

    });

    this.ListInventarioService.listMobiliario().subscribe((resp: any) => {
      console.log(resp);
    })

    this.showInventario();
  }

  showInventario() {
    let formdata = new FormData();
    // console.log(this.inventario_id);

    this.InventarioService.showInventario(this.inventario_id).subscribe((resp: any) => {

      console.log('resp I');
      console.log(resp);

      this.tipo_resguardo_select = resp.inventario.tipo_resguardo;

      formdata.append("tipo", resp.reporte.tipo_resguardo);
      console.log(formdata.get('tipo'));
      console.log(resp.reporte.id_reporte_resguardo);

      // this.ListInventarioService.showID(formdata, resp.inventario.id_inventario).subscribe((resp: any) => {
      //   console.log('resp M');
      //   console.log(resp);

      // })

      switch (this.tipo_resguardo_select) {
        case "4":
          this.nombre_mobiliario = resp.inventario.nombre_mobiliario;
          this.modelo_mobiliario = resp.inventario.modelo_mobiliario;
          this.fecha_entrega_mobiliario = new Date(resp.inventario.fecha_inicial).toISOString();
          this.descripcion_mobiliario = resp.inventario.descripcion_mobiliario;
          break;
        case "1":
          this.articulo_insumos = resp.inventario.nombre_insumo;
          this.cantidad_insumos = resp.inventario.cantidad;
          this.fecha_compra_insumos = new Date(resp.inventario.fecha_inicial).toISOString();
          this.descripcion_insumos = resp.inventario.descripcion;
          this.categoria = resp.inventario.categoria;
          break;
        case "3":
          this.marca_equipo = resp.inventario.marca_equipo;
          this.modelo_equipo = resp.inventario.modelo_equipo;
          this.serie_equipo = resp.inventario.numeroserie_equipo;
          this.tipo_equipo = resp.inventario.tipo_equipo;
          this.fecha_entrega_equipo = new Date(resp.inventario.fecha_inicial).toISOString();
          this.descripcion_equipo = resp.inventario.descripcion_equipo;
          break;
        case "2":
          this.nombre_caja = resp.inventario.nombre_caja;
          this.titulo_archivo = resp.inventario.titulo_archivo;
          this.fecha_entrega_archivo = new Date(resp.inventario.fecha_inicial).toISOString();
          this.folio_carpeta = resp.inventario.folio_carpeta;
          this.area_documento = resp.inventario.area_documento;
          break;

        default:
          break;
      }
      // this.giro_proveedor = resp.proveedor.giro_proveedor;
      // this.telefono_proveedor = resp.proveedor.telefono_proveedor;
      // this.observaciones_proveedor = resp.proveedor.observaciones_proveedor;


      // console.log(this.giro_proveedor);

    })

  }

  save() {
    let formdata = new FormData();
    
    formdata.append("tipo_resguardo", this.tipo_resguardo_select);
    switch (this.tipo_resguardo_select) {
      case "4":
        formdata.append("nombre_mobiliario", this.nombre_mobiliario);
        formdata.append("modelo_mobiliario", this.modelo_mobiliario);
        formdata.append("fecha_inicial", this.fecha_entrega_mobiliario);
        formdata.append("descripcion_mobiliario", this.descripcion_mobiliario);
        break;
      case "1":
        formdata.append("nombre_insumo", this.articulo_insumos);
        formdata.append("cantidad", this.cantidad_insumos);
        formdata.append("fecha_inicial", this.fecha_compra_insumos);
        formdata.append("descripcion", this.descripcion_insumos);
        formdata.append("categoria", this.categoria);
        break;
      case "3":
        formdata.append("marca_equipo", this.marca_equipo);
        formdata.append("modelo_equipo", this.modelo_equipo);
        formdata.append("numeroserie_equipo", this.serie_equipo);
        formdata.append("tipo_equipo", this.tipo_equipo);
        formdata.append("fecha_inicial", this.fecha_entrega_equipo);
        formdata.append("descripcion_equipo", this.descripcion_equipo);
        break;
      case "2":
        formdata.append("nombre_caja", this.nombre_caja);
        formdata.append("titulo_archivo", this.titulo_archivo);
        formdata.append("fecha_inicial", this.fecha_entrega_archivo);
        formdata.append("folio_carpeta", this.folio_carpeta);
        formdata.append("area_documento", this.area_documento);
        break;
        default:
          console.log("Tipo de resguardo no válido");
          break;
        }
        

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

    this.InventarioService.showInventario(this.inventario_id).subscribe((resp: any) => {
      console.log(resp);
      // return ;
      formdata.append("id_reporte_resguardo", resp.inventario.id_reporte_resguardo);

      this.InventarioService.editInventario(formdata, resp.inventario.id_inventario).subscribe((resp: any) => {
        console.log(resp);
        if (resp.message == 403) {
          this.text_validation = resp.message_text;
          return;
        }
        this.valid_form_success = true;
      });
      
    })
  }

  loadFile($event: any) {
    if ($event.target.files[0].type.indexOf("image") < 0) {
      this.text_validation = "Solamente pueden ser archivos de tipo imagen";
      return;
    }
    this.text_validation = ""
    this.imagen = $event.target.files[0];
    let reader = new FileReader();
    reader.readAsDataURL(this.imagen);
    reader.onload = () => this.imagen_prev = reader.result;
  }

  disabled() {
    this.valid_form = false;
    this.valid_form_success = false;
    this.text_validation = null;
  }

}
