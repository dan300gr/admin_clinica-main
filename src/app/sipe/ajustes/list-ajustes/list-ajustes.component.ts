import { Component } from '@angular/core';
import { routes } from 'src/app/shared/routes/routes';
import { AjustesService } from '../service/ajustes.service';

@Component({
  selector: 'app-list-ajustes',
  templateUrl: './list-ajustes.component.html',
  styleUrls: ['./list-ajustes.component.scss']
})
export class ListAjustesComponent {
  public routes = routes;
  public gasto_comida: string = '';
  public gasto_desayuno: string = '';
  public gasto_cena: string = '';
  public gasto_gasolina: string = '';
  public gasto_hospedaje: string = '';
  public hora_desayuno: string = '';
  public hora_comida: string = '';
  // public citas_nutri: string = '';
  // public citas_psico: string = '';

  // public dias_vacaciones: string = '';
  // public incremento_dias: string = '';

    public resp: any;
  valid_form: boolean = false;
  valid_form_success: boolean = false;
  text_validation: any;
  // public retardo: string = '';
  // public faltas: string = '';
  // public serv_vehi: string = '';
  // public llantas_vehi: string = '';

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
      this.gasto_comida = resp.ajustes.gasto_comida ?? '';
      this.gasto_desayuno = resp.ajustes.gasto_desayuno ?? '';
      this.gasto_cena = resp.ajustes.gasto_cena ?? '';
      this.gasto_gasolina = resp.ajustes.gasto_gasolina ?? '';
      this.gasto_hospedaje = resp.ajustes.gasto_hospedaje ?? '';
      this.hora_desayuno = resp.ajustes.hora_desayuno ?? '';
      this.hora_comida = resp.ajustes.hora_comida ?? '';
      // this.citas_nutri = resp.ajustes.numero_citas_nutriologa ?? '';
      // this.citas_psico = resp.ajustes.numero_citas_psicologa ?? '';
      
      // this.dias_vacaciones = resp.ajustes.dias_vacaciones ?? '';
      // this.incremento_dias = resp.ajustes.dias_aumento_vacaciones_anual ?? '';

      // this.retardo = resp.ajustes.tolerancia_retardo ?? '';
      // this.faltas = resp.ajustes.tolerancia_faltas ?? '';
      // this.serv_vehi = resp.ajustes.meses_servicio_vehiculo ?? '';
      // this.llantas_vehi = resp.ajustes.meses_llantas_vehiculo ?? '';
    });
  }

  save(grupo: number) {
    let formdata = new FormData();
    if (grupo == 1) {
      formdata.append("gasto_comida", this.gasto_comida);
      formdata.append("gasto_desayuno", this.gasto_desayuno);
      formdata.append("gasto_cena", this.gasto_cena);
      formdata.append("gasto_gasolina", this.gasto_gasolina);
      formdata.append("gasto_hospedaje", this.gasto_hospedaje);

      formdata.append("hora_desayuno", this.resp.ajustes.hora_desayuno);
      formdata.append("hora_comida", this.resp.ajustes.hora_comida);
      // formdata.append("numero_citas_nutriologa", this.resp.ajustes.numero_citas_nutriologa);
      // formdata.append("numero_citas_psicologa", this.resp.ajustes.numero_citas_psicologa);
      
      formdata.append("tolerancia_retardo", this.resp.ajustes.tolerancia_retardo);
      formdata.append("tolerancia_faltas", this.resp.ajustes.tolerancia_faltas);
      formdata.append("meses_servicio_vehiculo", this.resp.ajustes.meses_servicio_vehiculo);
      formdata.append("meses_llantas_vehiculo", this.resp.ajustes.meses_llantas_vehiculo);

    } else if (grupo == 2) {

      console.log("citas y beneficios");

      formdata.append("gasto_comida", this.resp.ajustes.gasto_comida);
      formdata.append("gasto_desayuno", this.resp.ajustes.gasto_desayuno);
      formdata.append("gasto_cena", this.resp.ajustes.gasto_cena);
      formdata.append("gasto_gasolina", this.resp.ajustes.gasto_gasolina);
      formdata.append("gasto_hospedaje", this.resp.ajustes.gasto_hospedaje);

      formdata.append("hora_desayuno", this.hora_desayuno);
      formdata.append("hora_comida", this.hora_comida);
      // formdata.append("numero_citas_nutriologa", this.citas_nutri);
      // formdata.append("numero_citas_psicologa", this.citas_psico);

      formdata.append("tolerancia_retardo", this.resp.ajustes.tolerancia_retardo);
      formdata.append("tolerancia_faltas", this.resp.ajustes.tolerancia_faltas);
      formdata.append("meses_servicio_vehiculo", this.resp.ajustes.meses_servicio_vehiculo);
      formdata.append("meses_llantas_vehiculo", this.resp.ajustes.meses_llantas_vehiculo);
    }

    this.valid_form = false;

    formdata.forEach((value, key) => {
     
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
    // formdata.append("tolerancia_retardo", this.retardo);
    // formdata.append("tolerancia_faltas", this.faltas);
    // formdata.append("meses_servicio_vehiculo", this.serv_vehi);
    // formdata.append("meses_llantas_vehiculo", this.llantas_vehi);

  }

  disabled() {
    this.valid_form = false;
    this.valid_form_success = false;
    this.text_validation = null;
  }

}
