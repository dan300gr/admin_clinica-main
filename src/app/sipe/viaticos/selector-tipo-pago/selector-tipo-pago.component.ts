import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-selector-tipo-pago',
  templateUrl: './selector-tipo-pago.component.html',
  styleUrls: ['./selector-tipo-pago.component.scss']
})
export class SelectorTipoPagoComponent {

  @Input() importe_solicitado: string = "";
  @Input() pre_datos: any = {};
  @Output() datos_tipo_pago = new EventEmitter<any>();
  actualizaDatos() {
    const datos_tipo_pago = {
      // tipo_gasto_select: this.tipo_gasto_select,
      importe_solicitado: this.importe_solicitado,
      // concepto: this.concepto,
      // descripcion_detallada: this.descripcion_detallada,
      formas_pago_select: this.formas_pago_select,
      factura: this.factura,
      rfc: this.rfc,
      beneficiario: this.beneficiario,
      banco: this.banco,
      cuenta: this.cuenta,
      clabe: this.clabe,
      numero_tarjeta: this.numero_tarjeta,
      _anticipo: this._anticipo,
      diferencia: this.diferencia,
    }
    console.log(datos_tipo_pago);
    
    this.datos_tipo_pago.emit(datos_tipo_pago);
  }

  // public tipo_gasto_select: string = ""; //1 ordinario / 2 extraordinario
  // public importe_solicitado: string = "";
  // public concepto: string = "";
  // public descripcion_detallada: string = "";
  public formas_pago_select: string = "";
  public factura: string = "No";
  public rfc: string = "";
  public beneficiario: string = "";
  public banco: string = "";
  public cuenta: string = "";
  public clabe: string = "";
  public numero_tarjeta: string = "";
  private _anticipo: string = "";
  public diferencia: string = "";


  
  ngOnChanges(changes: SimpleChanges) {
    // console.log(changes);
    if (changes['importe_solicitado'] && changes['importe_solicitado'].currentValue) {
      
      this.importeSolicitado = changes['importe_solicitado'].currentValue || "";
      this.formasPagoSelect = changes['pre_datos'].currentValue.formas_pago_select || "";
      this.facturaGasto = changes['pre_datos'].currentValue.factura || "No";
      this.rfcGasto = changes['pre_datos'].currentValue.rfc || "";
      this.beneficiarioGasto = changes['pre_datos'].currentValue.beneficiario || "";
      this.bancoGasto = changes['pre_datos'].currentValue.banco || "";
      this.cuentaGasto = changes['pre_datos'].currentValue.cuenta || "";
      this.clabeGasto = changes['pre_datos'].currentValue.clabe || "";
      this.numeroTarjeta = changes['pre_datos'].currentValue.numero_tarjeta || "";
      this.anticipo = changes['pre_datos'].currentValue._anticipo || "";
      this.diferenciaGasto = (parseFloat(this.importe_solicitado) - parseFloat(this.anticipo)).toString();
    }
    this.actualizaDatos();
  }

  // get tipoGastoSelect(): string {
    // return this.tipo_gasto_select;
  // }
  // set tipoGastoSelect(value: string) {
    // this.tipo_gasto_select = value;
    // // this.actualizaDatos();
  // }

  get importeSolicitado(): string {
    return this.importe_solicitado;
  }
  set importeSolicitado(value: string) {
    this.importe_solicitado = value;
    this.actualizaDatos();
  }

  // get conceptoGasto(): string {
    // return this.concepto;
  // }
  // set conceptoGasto(value: string) {
    // this.concepto = value;
    // this.actualizaDatos();
  // }

  // get descripcionDetallada(): string {
    // return this.descripcion_detallada;
  // }
  // set descripcionDetallada(value: string) {
    // this.descripcion_detallada = value;
    // this.actualizaDatos();
  // }

  get formasPagoSelect(): string {
    return this.formas_pago_select;
  }
  set formasPagoSelect(value: string) {
    this.formas_pago_select = value;
    this.actualizaDatos();
  }

  get facturaGasto(): string {
    return this.factura;
  }
  set facturaGasto(value: string) {
    this.factura = value;
    this.actualizaDatos();
  }

  get rfcGasto(): string {
    return this.rfc;
  }
  set rfcGasto(value: string) {
    this.rfc = value;
    this.actualizaDatos();
  }


  get beneficiarioGasto(): string {
    return this.beneficiario;
  }
  set beneficiarioGasto(value: string) {
    this.beneficiario = value;
    this.actualizaDatos();
  }

  get bancoGasto(): string {
    return this.banco;
  }
  set bancoGasto(value: string) {
    this.banco = value;
    this.actualizaDatos();
  }

  get cuentaGasto(): string {
    return this.cuenta;
  }
  set cuentaGasto(value: string) {
    this.cuenta = value;
    this.actualizaDatos();
  }

  get clabeGasto(): string {
    return this.clabe;
  }
  set clabeGasto(value: string) {
    this.clabe = value;
    this.actualizaDatos();
  }

  get numeroTarjeta(): string {
    return this.numero_tarjeta;
  }
  set numeroTarjeta(value: string) {
    this.numero_tarjeta = value;
    this.actualizaDatos();
  }

  get anticipo(): string {
    return this._anticipo;
  }
  set anticipo(value: string) {
    // En JavaScript/TypeScript, '' (cadena vacía) es un valor "falsy", es decir, se evalúa como false en un contexto booleano.
    // Por lo tanto, value == '' es true si value es exactamente una cadena vacía.
    // Si quieres asignar '0' cuando value es falsy (incluyendo '', null, undefined, 0, false), puedes usar:
    this._anticipo = value && parseFloat(value) <= parseFloat(this.importeSolicitado) ? value : '0';    
    const anticipo = parseFloat(this._anticipo);
    this.diferencia = (parseFloat(this.importe_solicitado) - anticipo).toString();
    
    this.actualizaDatos();
  }
  get diferenciaGasto(): string {
    return this.diferencia;
  }
  set diferenciaGasto(value: string) {
    this.diferencia = value;
    this.actualizaDatos();
  }

}
