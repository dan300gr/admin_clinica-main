import { Component, ViewChild } from '@angular/core';
import { ViaticosService } from '../service/viaticos.service';
import { ModalImagenComponent } from '../../../shared/modal-imagen/modal-imagen.component';

interface data {
  value: number;
  name: string;
}
@Component({
  selector: 'app-add-viaticos',
  templateUrl: './add-viaticos.component.html',
  styleUrls: ['./add-viaticos.component.scss']
})
export class AddViaticosComponent {

  @ViewChild('modalImagen') modalImagen!: ModalImagenComponent;

  abrirModalImagen(imagen: string) {
    this.modalImagen.abrirModal(imagen);
  }
  private _datos_tipo_pago: any;

  get datos_tipo_pago(): any {
    return this._datos_tipo_pago;
  }

  set datos_tipo_pago(value: any) {
    this._datos_tipo_pago = { ...value };
  }

  public tipo_resguardo_select: string = "";

  //rol reporte
  public USER: any = localStorage.getItem("user");
  public user: any;
  public id_usuario: string = "";
  public estado_reporte: string = "1";

  public fecha_inicial: string = "";
  public hora_inicial: string = "";
  public observaciones: string = "";
  public tipo_rol_reporte: string = "gastos";

  valid_form: boolean = false;
  valid_form_success: boolean = false;
  text_validation: any = null;

  public es_inventario: string = ""; //1 inventario / 2 diferente
  public tipo_inventario: string = "";
  public tipo_insumo: string = "";
  public inventario_gasto: string = "";
  public articulo: string = "";
  public articulos_inventario: any = [];
  public selectedNewArtcl: boolean = false;
  public nuevoArticulo: any;

  //gastos
  public tipo_gasto_select: string = ""; //1 ordinario / 2 extraordinario
  public importe_solicitado: string = "";
  public concepto: string = "";
  public descripcion_detallada: string = "";
  // public formas_pago_select: string = "";
  // public factura: string = "No";
  // public rfc: string = "";
  // public factura_a: string = "";
  // public beneficiario: string = "";
  // public banco: string = "";
  // public cuenta: string = "";
  // public clabe: string = "";
  // public numero_tarjeta: string = "";
  // private _anticipo: string = "";
  // public diferencia: string = "";

  // cotizaciones 
  public selesct_cotizaion: boolean = false;
  public cotizacion1: any = "";
  public costo1: any = "";
  public cotizacion2: any = "";
  public costo2: any = "";
  public cotizacion3: any = "";
  public costo3: any = "";
  // public imagen: any;
  public imagen_prev_1: any = "assets/img/user-06.jpg";
  public imagen_prev_2: any = "assets/img/user-06.jpg";
  public imagen_prev_3: any = "assets/img/user-06.jpg";




  constructor(public gastoservices: ViaticosService,) {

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


  getArticulos() {
    this.articulo = '';
    this.articulos_inventario = [];
    console.log(this.tipo_inventario);
    this.gastoservices.listConfig(this.tipo_inventario).subscribe((resp: any) => {
      console.log(resp);
      const insumo = ["Insumo", "Limpieza", "Papeleria"];
      console.log(resp.articulos.data);
      this.articulos_inventario = insumo.includes(this.insumoFinal())
        ? resp.articulos.data.filter(
          (item: any) => item.categoria == this.insumoFinal()
        )
        : resp.articulos.data;

    });
  }



  save() {
    // this.actualizaDatos();
    this.valid_form = false;
    // if (!this.nombre || !this.contrasenia || !this.conf_contra || !this.email) {
    //   this.valid_form = true;
    //   return;
    // }
    // if (this.factura_a == "") {
    //   this.factura_a = "";
    // }

    let formdata = new FormData();
    formdata.append("fecha_inicial", new Date().toISOString());
    formdata.append("hora_inicial", this.hora_inicial);


    formdata.append("id_usuario", this.id_usuario);
    formdata.append("estado_rol_reporte", this.estado_reporte);
    formdata.append("tipo_rol_reporte", this.tipo_rol_reporte);

    // Usar los valores de datos_tipo_pago del selector
    formdata.append("tipo_gasto", this.tipo_gasto_select || "");
    formdata.append("importe_solicitado", this.importe_solicitado || "");
    formdata.append("concepto_gasto", this.concepto || "");
    formdata.append("descripcion_gasto", this.descripcion_detallada || "");
    formdata.append("forma_pago_gasto", this.datos_tipo_pago?.formas_pago_select || "");
    formdata.append("factura", this.datos_tipo_pago?.factura || "");
    formdata.append("rfc", this.datos_tipo_pago?.rfc || "N/A");
    formdata.append("beneficiario", this.datos_tipo_pago?.beneficiario || "N/A");
    formdata.append("banco", this.datos_tipo_pago?.banco || "N/A");
    formdata.append("cuenta", this.datos_tipo_pago?.cuenta || "N/A");
    formdata.append("clabe", this.datos_tipo_pago?.clabe || "N/A");
    formdata.append("numero_tarjeta", this.datos_tipo_pago?.numero_tarjeta || "N/A");
    formdata.append("anticipo", this.datos_tipo_pago?._anticipo || "");
    formdata.append("inventario_gasto", this.insumoFinal());
    formdata.append("articulo", this.selectedNewArtcl ? this.nuevoArticulo : this.articulo);
    // si es nuevo articulo, guardo 'nuevo articulo' en observaciones de rolreporte, todos los demas son null
    formdata.append("selectedNewArtcl", this.selectedNewArtcl ? '1' : '0');

    if (this.cotizacion1) {
      if (!this.costo1) {
        this.text_validation = "Falta completar campos";
        return;
      }
      formdata.append("cotizacion1", this.cotizacion1);
      formdata.append("costo1", this.costo1);
    }
    if (this.cotizacion2) {
      if (!this.costo2) {
        this.text_validation = "Falta completar campos";
        return;
      }
      formdata.append("cotizacion2", this.cotizacion2);
      formdata.append("costo2", this.costo2);

    }
    if (this.cotizacion3) {
      if (!this.costo3) {
        this.text_validation = "Falta completar campos";
        return;
      }
      formdata.append("cotizacion3", this.cotizacion3);
      formdata.append("costo3", this.costo3);
    }

    this.valid_form_success = false;
    this.text_validation = null;
    this.gastoservices.storeViatico(formdata).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.text_validation = resp.message_text;
      }
      this.valid_form_success = true;
      this.es_inventario = "";
      this.tipo_inventario = "";
      this.tipo_insumo = "";

    });
  }

  public insumoFinal() {
    let eni = '';
    if (this.es_inventario == "1") {
      if (this.tipo_inventario == "insumos") eni = this.tipo_insumo;
      else eni = this.tipo_inventario;
    }
    return eni;
  }

  disabled() {
    this.valid_form = false;
    this.valid_form_success = false;
    this.text_validation = null;
  }


  loadFile($event: any, value: number) {
    if ($event.target.files[0].type.indexOf("image") < 0) {
      this.text_validation = "Solamente pueden ser archivos de tipo imagen";
      return;
    }
    this.text_validation = ""

    switch (value) {
      case 1:
        this.cotizacion1 = $event.target.files[0];
        let reader = new FileReader();
        reader.readAsDataURL(this.cotizacion1);
        reader.onload = () => this.imagen_prev_1 = reader.result;
        break;
      case 2:
        this.cotizacion2 = $event.target.files[0];
        let reader2 = new FileReader();
        reader2.readAsDataURL(this.cotizacion2);
        reader2.onload = () => this.imagen_prev_2 = reader2.result;
        break;
      case 3:
        this.cotizacion3 = $event.target.files[0];
        let reader3 = new FileReader();
        reader3.readAsDataURL(this.cotizacion3);
        reader3.onload = () => this.imagen_prev_3 = reader3.result;
        break;
      default:
        break;
    }


  }


}
