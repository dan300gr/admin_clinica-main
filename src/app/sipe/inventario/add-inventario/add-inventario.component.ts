import { Component, ViewChild } from '@angular/core';
import { InventarioService } from '../service/inventario.service';
import { ModalImagenComponent } from '../../../shared/modal-imagen/modal-imagen.component';

interface data {
  value: number;
  name: string;
}
@Component({
  selector: 'app-add-inventario',
  templateUrl: './add-inventario.component.html',
  styleUrls: ['./add-inventario.component.scss']
})
export class AddInventarioComponent {

  @ViewChild('modalImagen') modalImagen!: ModalImagenComponent;
  abrirModalImagen(imagen: string) {
    this.modalImagen.abrirModal(imagen);
  }

  public tipo_resguardo_select: string = "";
  public imagen: any;
  public imagen_prev: any = "assets/img/user-06.jpg";

  //rol reporte
  public USER: any = localStorage.getItem("user");
  public user: any;
  public id_usuario: string = "";
  public estado_reporte: string = "1";
  public fecha_inicial: string = "";
  public hora_inicial: string = "";

  public observaciones: string = "";

  public tipo_rol_reporte: string = "inventario";


  public bodegas: any = [];// para el lugar donde se van a quedar 
  public id_bodega: string = "";

  valid_form: boolean = false;
  valid_form_success: boolean = false;
  text_validation: any = null;
  tipo_resguardo: data[] = [
    { name: "Insumos", value: 1 },
    { name: "Archivo/carpeta", value: 2 },
    { name: "Informática", value: 3 },
    { name: "Mobiliario", value: 4 },
  ];

  public fecha_inventario: string = "";

  //insumos

  public articulo_insumos: string = "";
  public cantidad_insumos: string = "";
  // public fecha_compra_insumos: string = "";
  public descripcion_insumos: string = "";
  public categoria: string = "";

  //Archivos

  public nombre_caja: string = "";
  public titulo_archivo: string = "";
  // public fecha_entrega_archivo: string = "";
  public folio_carpeta: string = "";
  public area_documento: string = "";
  public anaquel: string = "";
  public caja: string = "";
  public archivero: string = "";
  public genero: string = "";

  //Equipo de computo

  public marca_equipo: string = "";
  public modelo_equipo: string = "";
  public serie_equipo: string = "";
  public tipo_equipo: string = "";
  // public fecha_entrega_equipo: string = "";
  public descripcion_equipo: string = "";

  //Mobiliario

  public nombre_mobiliario: string = "";
  public modelo_mobiliario: string = "";
  // public serie_mobiliario: string = "";
  // public fecha_entrega_mobiliario: string = "";
  public descripcion_mobiliario: string = "";


  constructor(
    public InventarioService: InventarioService,
  ) {

    let date = new Date()
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Los meses comienzan en 0
    const day = String(date.getDate() + 1).padStart(2, '0');
    let year = date.getFullYear()

    // Formatear hora
    const hours = String(date.getHours()).padStart(2, '0');    // Hora en formato de 2 dígitos
    const minutes = String(date.getMinutes()).padStart(2, '0'); // Minutos en formato de 2 dígitos
    const seconds = String(date.getSeconds()).padStart(2, '0'); // Segundos en formato de 2 dígitos

    // Combinar fecha y hora
    this.fecha_inicial = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    this.hora_inicial = `${hours}:${minutes}:${seconds}`

    // this.fecha_inicial = `${year}-${month}-${day}`;
    // Formato 'YYYY-MM-DD'
    let USER = localStorage.getItem("user");
    this.user = JSON.parse(USER ? USER : '');
    this.id_usuario = this.user.id;
    // console.log(this.fecha_inicial);
  }
  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    this.InventarioService.listConfig().subscribe((resp: any) => {
      // console.log(resp);
      this.bodegas = resp.bodegas
    })
  }

  save() {

    this.valid_form = false;

    // console.log(typeof this.tipo_resguardo_select);
    // if (!this.nombre || !this.contrasenia || !this.conf_contra || !this.email) {
    //   this.valid_form = true;
    //   return;
    // }
    let formdata = new FormData();

    formdata.append("fecha_inicial", this.fecha_inventario);

    switch (this.tipo_resguardo_select + "") {
      //insumos
      case "1":
        // console.log('bodega id:' + this.id_bodega);
        // console.log(this.tipo_resguardo_select);


        formdata.append("hora_inicial", this.hora_inicial);

        formdata.append("id_usuario", this.id_usuario);
        formdata.append("estado_rol_reporte", this.estado_reporte);
        formdata.append("tipo_rol_reporte", this.tipo_rol_reporte);
        formdata.append("observaciones", this.observaciones);

        formdata.append("id_inventario_general", this.id_bodega);
        formdata.append("tipo_resguardo", this.tipo_resguardo_select);
        formdata.append("imagen", this.imagen);

        formdata.append("nombre_insumo", this.articulo_insumos);
        formdata.append("descripcion", this.descripcion_insumos);
        formdata.append("cantidad", this.cantidad_insumos);
        formdata.append("categoria", this.categoria);

        console.log(formdata.get("categoria"));


        this.valid_form_success = false;
        this.text_validation = null;
        this.InventarioService.storeInventario(formdata).subscribe((resp: any) => {
          console.log(resp);
          if (resp.message == 403) {
            this.text_validation = resp.message_text;
          }
          this.valid_form_success = true;
          this.estado_reporte = "";
          this.id_usuario = "";
          this.tipo_rol_reporte = "";
          this.fecha_inicial = "";
          this.hora_inicial = "";
          this.articulo_insumos = "";
          this.cantidad_insumos = "";
          // this.fecha_compra_insumos = "";
          this.descripcion_insumos = "";

          this.observaciones = "";
          this.id_bodega = "";
          this.tipo_resguardo_select = "";


          this.imagen = null;
          this.imagen_prev = null;
        });
        break;
      //archivos
      case '2':
        formdata.append("hora_inicial", this.hora_inicial);

        formdata.append("id_usuario", this.id_usuario);
        formdata.append("estado_rol_reporte", this.estado_reporte);
        formdata.append("tipo_rol_reporte", this.tipo_rol_reporte);
        formdata.append("observaciones", this.observaciones);

        formdata.append("id_inventario_general", this.id_bodega);
        formdata.append("tipo_resguardo", this.tipo_resguardo_select);
        formdata.append("imagen", this.imagen);


        formdata.append("nombre_caja", this.nombre_caja);
        formdata.append("titulo_archivo", this.titulo_archivo);
        formdata.append("folio_carpeta", this.folio_carpeta);
        formdata.append("area_documento", this.area_documento);
        formdata.append("anaquel", this.anaquel ?? '');
        formdata.append("caja", this.caja ?? '');
        formdata.append("archivero", this.archivero ?? '');
        formdata.append("genero", this.genero ?? '');




        this.valid_form_success = false;
        this.text_validation = null;
        this.InventarioService.storeInventario(formdata).subscribe((resp: any) => {
          console.log(resp);
          if (resp.message == 403) {
            this.text_validation = resp.message_text;
          }
          this.valid_form_success = true;
          this.estado_reporte = "";
          this.id_usuario = "";
          this.tipo_rol_reporte = "";
          this.fecha_inicial = "";
          this.hora_inicial = "";

          this.observaciones = "";
          this.id_bodega = "";
          this.tipo_resguardo_select = "";

          this.nombre_caja = "";
          this.titulo_archivo = "";
          this.serie_equipo = "";
          this.folio_carpeta = "";
          // this.fecha_entrega_archivo = "";
          this.area_documento = "";
          this.anaquel = "";
          this.caja = "";
          this.archivero = "";
          this.genero = "";

          this.imagen = null;
          this.imagen_prev = null;
        });
        break;
      //equipo computo
      case '3':
        formdata.append("hora_inicial", this.hora_inicial);

        formdata.append("id_usuario", this.id_usuario);
        formdata.append("estado_rol_reporte", this.estado_reporte);
        formdata.append("tipo_rol_reporte", this.tipo_rol_reporte);
        formdata.append("observaciones", this.observaciones);

        formdata.append("id_inventario_general", this.id_bodega);
        formdata.append("tipo_resguardo", this.tipo_resguardo_select);
        formdata.append("imagen", this.imagen);

        formdata.append("marca_equipo", this.marca_equipo);
        formdata.append("modelo_equipo", this.modelo_equipo);
        formdata.append("numeroserie_equipo", this.serie_equipo);
        formdata.append("tipo_equipo", this.tipo_equipo);

        formdata.append("descripcion_equipo", this.descripcion_equipo);



        this.valid_form_success = false;
        this.text_validation = null;
        this.InventarioService.storeInventario(formdata).subscribe((resp: any) => {
          console.log(resp);
          if (resp.message == 403) {
            this.text_validation = resp.message_text;
          }
          this.valid_form_success = true;
          this.estado_reporte = "";
          this.id_usuario = "";
          this.tipo_rol_reporte = "";
          this.fecha_inicial = "";
          this.hora_inicial = "";

          this.observaciones = "";
          this.id_bodega = "";
          this.tipo_resguardo_select = "";

          this.marca_equipo = "";
          this.modelo_equipo = "";
          this.serie_equipo = "";
          this.tipo_equipo = "";
          // this.fecha_entrega_equipo = "";
          this.descripcion_equipo = "";

          this.imagen = null;
          this.imagen_prev = null;
        });

        break;
      //Mobiliario
      case '4':

        formdata.append("hora_inicial", this.hora_inicial);

        formdata.append("id_usuario", this.id_usuario);
        formdata.append("estado_rol_reporte", this.estado_reporte);
        formdata.append("tipo_rol_reporte", this.tipo_rol_reporte);
        formdata.append("observaciones", this.observaciones);

        formdata.append("id_inventario_general", this.id_bodega);
        formdata.append("tipo_resguardo", this.tipo_resguardo_select);
        formdata.append("imagen", this.imagen);


        formdata.append("nombre_mobiliario", this.nombre_mobiliario);
        formdata.append("modelo_mobiliario", this.modelo_mobiliario);
        formdata.append("descripcion_mobiliario", this.descripcion_mobiliario);



        this.valid_form_success = false;
        this.text_validation = null;
        this.InventarioService.storeInventario(formdata).subscribe((resp: any) => {
          console.log(resp);
          if (resp.message == 403) {
            this.text_validation = resp.message_text;
          }
          this.valid_form_success = true;
          this.estado_reporte = "";
          this.id_usuario = "";
          this.tipo_rol_reporte = "";
          this.fecha_inicial = "";
          this.hora_inicial = "";

          this.observaciones = "";
          this.id_bodega = "";
          this.tipo_resguardo_select = "";

          // this.fecha_entrega_mobiliario = "";
          this.nombre_mobiliario = "";
          this.modelo_mobiliario = "";
          this.descripcion_mobiliario = "";

          this.imagen = null;
          this.imagen_prev = null;
        });

        break;

      default:

        this.valid_form = true;
        return;
      // break;
    }

    this.fecha_inventario = '';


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
