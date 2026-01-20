import { Component, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ViaticosService } from '../service/viaticos.service';
import { ModalImagenComponent } from '../../../shared/modal-imagen/modal-imagen.component';


@Component({
  selector: 'app-edit-viaticos',
  templateUrl: './edit-viaticos.component.html',
  styleUrls: ['./edit-viaticos.component.scss']
})
export class EditViaticosComponent {
  @ViewChild('modalImagen') modalImagen!: ModalImagenComponent;

  abrirModalImagen(imagen: string) {
    this.modalImagen.abrirModal(imagen);
  }
  datos_tipo_pago: any;

  // Datos del selector tipo de pago
  private _pre_datos: any = {};

  get pre_datos(): any {
    return this._pre_datos;
  }

  set pre_datos(value: any) {
    this._pre_datos = { ...value };
  }

  valid_form: boolean = false;
  valid_form_success: boolean = false;
  text_validation: any = null;

  public foto: string = "";
  public name: string = "";
  public email: string = "";
  public id_usuario: string = "";

  public departamento: string = "";
  public puesto: string = "";
  public role: string = "";
  public empresa: string = "";

  public tipo_gasto_select: string = ""; //1 ordinario / 2 extraordinario
  public importe_solicitado: string = "";
  public concepto: string = "";
  public descripcion_detallada: string = "";
  public formas_pago_select: string = "";
  // public factura: string = "No";
  // public rfc: string = "";
  // public beneficiario: string = "";
  // public banco: string = "";
  // public cuenta: string = "";
  // public clabe: string = "";
  // public numero_tarjeta: string = "";
  // public factura_a: string = "";
  public es_inventario: string = ''; //1 ordinario / 2 extraordinario
  public tipo_inventario: string = "";
  public tipo_insumo: string = "";
  public inventario_gasto: string = "";
  public articulo: string = "";
  public articulos_inventario: any = [];

  // cotizaciones 
  public cotizaciones: any = null;

  public selesct_cotizaion: boolean = false;
  public cotizacion1: any = null;
  public costo1: any = "";
  public id_cotizacion1: any = null;
  public cotizacion2: any = null;
  public costo2: any = "";
  public id_cotizacion2: any = null;
  public cotizacion3: any = null;
  public costo3: any = "";
  public id_cotizacion3: any = null;
  // public imagen: any;
  public imagen_prev_1: any = "assets/img/user-06.jpg";
  public imagen_prev_2: any = "assets/img/user-06.jpg";
  public imagen_prev_3: any = "assets/img/user-06.jpg";


  viatico_id: any;
  constructor(
    public gastoservices: ViaticosService,
    public activedRoute: ActivatedRoute,
  ) { }
  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    this.activedRoute.params.subscribe((resp: any) => {
      // console.log(resp.id);
      this.viatico_id = resp.id;
    });

    this.showIlustracion();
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

  showIlustracion() {
    this.gastoservices.showViatico(this.viatico_id).subscribe((resp: any) => {
      console.log(resp);


      const importe = parseFloat(resp.reporte.importe_solicitado) || 0;
      const anticipo = parseFloat(resp.reporte.anticipo) || 0;
      const diferencia = importe - anticipo;

      this.pre_datos = {
        formas_pago_select: resp.reporte.forma_pago_gasto,
        factura: resp.reporte.factura,
        rfc: resp.reporte.rfc,
        beneficiario: resp.reporte.beneficiariop,
        banco: resp.reporte.banco,
        cuenta: resp.reporte.cuenta,
        clabe: resp.reporte.clabe,
        numero_tarjeta: resp.reporte.numero_tarjeta,
        _anticipo: resp.reporte.anticipo,
        diferencia: diferencia + ''
      }
      // this.factura_a = resp.reporte.factura_a;
      // if (resp.reporte.beneficiariop == "N/A") {
      //   this.beneficiario = "";
      // }
      // if (resp.reporte.rfc == "N/A") {
      //   this.rfc = "";
      // }
      // if (resp.reporte.banco == "N/A") {
      //   this.banco = "";
      // }
      // if (resp.reporte.cuenta == "N/A") {
      //   this.cuenta = "";
      // }
      // if (resp.reporte.clabe == "N/A") {
      //   this.clabe = "";
      // }

      this.foto = resp.reporte.fotouser;
      this.name = resp.reporte.nameuser;
      this.email = resp.reporte.email;
      this.id_usuario = resp.reporte.id_usuario;

      this.departamento = resp.reporte.departamento;
      this.puesto = resp.reporte.puesto;
      this.role = resp.reporte.role_name;
      this.empresa = resp.reporte.empresa;

      this.formas_pago_select = resp.reporte.forma_pago_gasto;
      this.tipo_gasto_select = resp.reporte.tipo_gasto;
      this.importe_solicitado = resp.reporte.importe_solicitado;
      this.concepto = resp.reporte.concepto_gasto;
      this.descripcion_detallada = resp.reporte.descripcion_gasto;

      if (resp.reporte.cotizaciones.length) {
        this.cotizaciones = resp.reporte.cotizaciones;
        this.selesct_cotizaion = true;

        // Llenar según la cantidad existente
        if (this.cotizaciones.length >= 1) {
          this.id_cotizacion1 = this.cotizaciones[0].id_cotizaciones_gasto;
          this.imagen_prev_1 = this.cotizaciones[0].evidencia;
          this.costo1 = this.cotizaciones[0].costo;
        }

        if (this.cotizaciones.length >= 2) {
          this.id_cotizacion2 = this.cotizaciones[1].id_cotizaciones_gasto;
          this.imagen_prev_2 = this.cotizaciones[1].evidencia;
          this.costo2 = this.cotizaciones[1].costo;
        }

        if (this.cotizaciones.length >= 3) {
          this.id_cotizacion3 = this.cotizaciones[2].id_cotizaciones_gasto;
          this.imagen_prev_3 = this.cotizaciones[2].evidencia;
          this.costo3 = this.cotizaciones[2].costo;
        }
      }

      const insumo = ["Insumo", "Limpieza", "Papeleria"];
      const inventario = ["insumos", "mobiliario", "archivo", "informatica"];
      this.es_inventario = '1';
      if (insumo.includes(resp.reporte.inventario)) {
        this.tipo_inventario = "insumos";
        this.tipo_insumo = resp.reporte.inventario;
      } else if (inventario.includes(resp.reporte.inventario)) {
        this.tipo_inventario = resp.reporte.inventario;
      } else {
        this.es_inventario = '2';
      }

      if (this.tipo_inventario) this.getArticulos();

    })
  }



  save() {
    // if (this.beneficiario == "") {
    //   this.beneficiario = "N/A";
    // }

    // if (this.rfc == "") {
    //   this.rfc = "N/A";
    // }

    // if (this.banco == "") {
    //   this.banco = "N/A";
    // }

    // if (this.cuenta == "") {
    //   this.cuenta = "N/A";
    // }

    // if (this.clabe == "") {
    //   this.clabe = "N/A";
    // }
    // if (this.numero_tarjeta == "") {
    //   this.numero_tarjeta = "N/A";
    // }

    console.log(this.datos_tipo_pago);



    let formdata = new FormData();
    formdata.append("tipo_gasto_select", this.tipo_gasto_select);
    formdata.append("importe_solicitado", this.importe_solicitado);
    formdata.append("concepto", this.concepto);
    formdata.append("descripcion_gasto", this.descripcion_detallada);
    formdata.append("forma_pago_gasto", this.datos_tipo_pago?.formas_pago_select || "");
    formdata.append("factura", this.datos_tipo_pago?.factura || "");
    formdata.append("rfc", this.datos_tipo_pago?.rfc || "N/A");
    formdata.append("beneficiario", this.datos_tipo_pago?.beneficiario || "N/A");
    formdata.append("banco", this.datos_tipo_pago?.banco || "N/A");
    formdata.append("cuenta", this.datos_tipo_pago?.cuenta || "N/A");
    formdata.append("clabe", this.datos_tipo_pago?.clabe || "N/A");
    formdata.append("numero_tarjeta", this.datos_tipo_pago?.numero_tarjeta || "N/A");
    formdata.append("anticipo", this.datos_tipo_pago?._anticipo || "");
    if (this.insumoFinal() != '') formdata.append("inventario_gasto", this.insumoFinal());
    if (this.articulo != '') formdata.append("articulo", this.articulo);

    console.log(formdata.get("rfc"));
    // console.log(this.formas_pago_select);

    // console.log('los dis');
    this.valid_form = false;

    formdata.forEach((value, key) => {
      if (!value) {
        this.valid_form = true;
        console.log(`${key} está vacío`);
      }
    });
    if (this.valid_form) {
      return;
    }

    if (this.cotizacion1 || this.id_cotizacion1) {
      if (!this.costo1) {
        this.text_validation = "Falta completar campos";
        return;
      }
      if (this.id_cotizacion1) formdata.append("id_cotizacion1", this.id_cotizacion1);
      if (this.cotizacion1) formdata.append("cotizacion1", this.cotizacion1);
      formdata.append("costo1", this.costo1);
    }
    if (this.cotizacion2 || this.id_cotizacion2) {
      if (!this.costo2) {
        this.text_validation = "Falta completar campos";
        return;
      }
      if (this.id_cotizacion2) formdata.append("id_cotizacion2", this.id_cotizacion2);
      if (this.cotizacion2) formdata.append("cotizacion2", this.cotizacion2);
      formdata.append("costo2", this.costo2);

    }
    if (this.cotizacion3 || this.id_cotizacion3) {
      if (!this.costo3) {
        this.text_validation = "Falta completar campos";
        return;
      }
      if (this.id_cotizacion3) formdata.append("id_cotizacion3", this.id_cotizacion3);
      if (this.cotizacion3) formdata.append("cotizacion3", this.cotizacion3);
      formdata.append("costo3", this.costo3);
    }

    this.valid_form_success = false;
    this.text_validation = null;
    this.gastoservices.editViatico(formdata, this.viatico_id).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.text_validation = resp.message_text;
        return;
      }
      this.valid_form_success = true;
    });

    console.log(formdata.get("formas_pago_select"));
  }

  // loadFile($event: any) {
  // if ($event.target.files[0].type.indexOf("image") < 0) {
  //   this.text_validation = "Solamente pueden ser archivos de tipo imagen";
  //   return;
  // }
  // this.text_validation = ""
  // this.imagen_logo = $event.target.files[0];
  // let reader = new FileReader();
  // reader.readAsDataURL(this.imagen_logo);
  // reader.onload = () => this.imagen_prev = reader.result;
  // }

  disabled() {
    this.valid_form = false;
    this.valid_form_success = false;
    this.text_validation = null;
  }

  public insumoFinal() {
    let eni = '';
    if (this.es_inventario == "1") {
      if (this.tipo_inventario == "insumos") eni = this.tipo_insumo;
      else eni = this.tipo_inventario;
    }
    return eni;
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
