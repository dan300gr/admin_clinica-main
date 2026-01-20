import { Component } from '@angular/core';
import { routes } from 'src/app/shared/routes/routes';
import { AjustesService } from '../service/ajustes.service';

@Component({
  selector: 'app-control-operativo',
  templateUrl: './control-operativo.component.html',
  styleUrls: ['./control-operativo.component.scss']
})
export class ControlOperativoComponent {
  public routes = routes;
  public retardo: string = '';
  public faltas: string = '';
  public serv_vehi: string = '';
  public llantas_vehi: string = '';
  public gasto_comida: string = '';
  public gasto_desayuno: string = '';
  public gasto_cena: string = '';
  public gasto_gasolina: string = '';
  public gasto_hospedaje: string = '';
  public hora_desayuno: string = '';
  public hora_comida: string = '';
  public citas_nutri: string = '';
  public citas_psico: string = '';
  public dias_vacaciones: string = '';
  public incremento_dias: string = '';

  public resp: any;
  valid_form: boolean = false;
  valid_form_success: boolean = false;
  text_validation: any;
  constructor(
    public ajustesService: AjustesService
  ) { }
  ngOnInit() {
    this.showData();
  }

  showData() {
    this.ajustesService.showAjustes("-1").subscribe((resp: any) => {
      console.log(resp);
      this.resp = resp;
      this.retardo = resp.ajustes.tolerancia_retardo ?? '';
      this.faltas = resp.ajustes.tolerancia_faltas ?? '';
      this.serv_vehi = resp.ajustes.meses_servicio_vehiculo ?? '';
      this.llantas_vehi = resp.ajustes.meses_llantas_vehiculo ?? '';

    });
  }

  save() {
    let formdata = new FormData();
    formdata.append("gasto_comida", this.resp.ajustes.gasto_comida);
    formdata.append("gasto_desayuno", this.resp.ajustes.gasto_desayuno);
    formdata.append("gasto_cena", this.resp.ajustes.gasto_cena);
    formdata.append("gasto_gasolina", this.resp.ajustes.gasto_gasolina);
    formdata.append("gasto_hospedaje", this.resp.ajustes.gasto_hospedaje);
    formdata.append("hora_desayuno", this.resp.ajustes.hora_desayuno);
    formdata.append("hora_comida", this.resp.ajustes.hora_comida);
    formdata.append("numero_citas_nutriologa", this.resp.ajustes.numero_citas_nutriologa);
    formdata.append("numero_citas_psicologa", this.resp.ajustes.numero_citas_psicologa);
    formdata.append("dias_vacaciones", this.resp.ajustes.dias_vacaciones);
    formdata.append("dias_aumento_vacaciones_anual", this.resp.ajustes.dias_aumento_vacaciones_anual);

    formdata.append("tolerancia_retardo", this.retardo);
    formdata.append("tolerancia_faltas", this.faltas);
    formdata.append("meses_servicio_vehiculo", this.serv_vehi);
    formdata.append("meses_llantas_vehiculo", this.llantas_vehi);

    this.valid_form = false;

    formdata.forEach((value, key) => {
      // console.log(value);
      // console.log(null);

      if (!value || value == 'null') {
        this.valid_form = true;
        console.log(`${key} está vacío`);
      }
    });
    if (this.valid_form) {
      this.text_validation = "No puede dejar ningún campo vacío";
      return;
    }

    this.valid_form_success = false;
    this.text_validation = null;
    this.ajustesService.editAjustes(formdata, 1).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.text_validation = resp.message_text;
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
