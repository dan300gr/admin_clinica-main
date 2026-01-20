import { Component, OnInit } from '@angular/core';
import { ReclutamientoService } from '../service/reclutamiento.service';
import { HasPermisoService } from 'src/app/shared/directives/has-permiso.service';

interface data { value: string; }

@Component({
  selector: 'app-add-reclutamiento',
  templateUrl: './add-reclutamiento.component.html',
  styleUrls: ['./add-reclutamiento.component.scss']
})
export class AddReclutamientoComponent implements OnInit {

  public USER: any = localStorage.getItem('user');
  public user: any;
  public id_usuario: string = '';
  public estado_reporte: string = '1';
  public fecha_inicial: string = '';

  public nombre_puesto: string = '';
  public tipo_puesto: string = '';
  public tipo_vacante: string = '';
  public sexo_rc: string = '';
  public edad_rc: string = '';
  public carrera_rc: string = '';
  public experiencia_rc: string = '';
  public habilidades_rc: string = '';
  public conocimiento_rc: string = '';
  public funciones_rc: string = '';
  public estado_civil_rc: string = '';
  public observaciones_rc: string = '';

  //  Campos RH
  public tipo_contrato_rc: string = '';
  public jornada_rc: string = '';
  public ubicacion_rc: string = '';
  public salario_inicial_rc: string = '';
  public salario_final_rc: string = '';

  valid_form = false;
  valid_form_success = false;
  text_validation: any = null;

  public sexo_select: data[] = [
    { value: 'Masculino' },
    { value: 'Femenino' },
    { value: 'Ambos' },
  ];

  public rh_area: string = '';

  // Contrato
  public rh_contrato_sel: string = '';
  public rh_contrato_otro: string = '';
  public rh_contrato_por: string  = '';

  // Jornada (LV, LS, OTRO)
  public rh_jornada_sel: string = '';
  public rh_jornada_otro: string = '';

  // Ubicación (CORPORATIVO, DOMICILIO, OTRO)
  public rh_ubi_sel: string = '';
  public rh_ubi_otro: string = '';

  constructor(
    public ReclutamientoService: ReclutamientoService,
    public hasPermiso: HasPermisoService
  ) {}

  ngOnInit(): void {
    const date = new Date();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    this.fecha_inicial = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;

    const USER = localStorage.getItem('user');
    try {
      this.user = USER ? JSON.parse(USER) : null;
    } catch {
      this.user = null;
    }
    this.id_usuario = this.user?.id ?? '';
  }

  get puedeProcesarVacante(): boolean {
    return this.hasPermiso.hasPermiso(['procesar_vacante'], this.user);
  }

  private buildRHStrings(): void {
    // tipo_contrato_rc
    switch (this.rh_contrato_sel) {
      case 'DET_1M':     this.tipo_contrato_rc = 'DETERMINADO 1 MES'; break;
      case 'DET_3M':     this.tipo_contrato_rc = 'DETERMINADO 3 MESES'; break;
      case 'DET_OTRO':   this.tipo_contrato_rc = `DETERMINADO OTRO: ${this.rh_contrato_otro || ''}`.trim(); break;
      case 'IND_INMED':  this.tipo_contrato_rc = 'INDETERMINADO INMEDIATO'; break;
      case 'IND_POR':    this.tipo_contrato_rc = `INDETERMINADO POR: ${this.rh_contrato_por || ''}`.trim(); break;
      default:           this.tipo_contrato_rc = '';
    }

    // jornada_rc
    if (this.rh_jornada_sel === 'LV')      this.jornada_rc = 'L - V';
    else if (this.rh_jornada_sel === 'LS') this.jornada_rc = 'L - S';
    else if (this.rh_jornada_sel === 'OTRO') this.jornada_rc = `OTRO: ${this.rh_jornada_otro || ''}`.trim();
    else this.jornada_rc = '';

    // ubicacion_rc
    if (this.rh_ubi_sel === 'CORPORATIVO')      this.ubicacion_rc = 'CORPORATIVO';
    else if (this.rh_ubi_sel === 'DOMICILIO')   this.ubicacion_rc = 'DOMICILIO';
    else if (this.rh_ubi_sel === 'OTRO')        this.ubicacion_rc = `OTRO: ${this.rh_ubi_otro || ''}`.trim();
    else this.ubicacion_rc = '';
  }

  save() {
    this.valid_form = false;

    if (!this.tipo_puesto || !this.tipo_vacante || !this.carrera_rc || !this.experiencia_rc || !this.funciones_rc ||
        !this.edad_rc || !this.habilidades_rc || !this.sexo_rc || !this.nombre_puesto || !this.conocimiento_rc) {
      this.valid_form = true;
      return;
    }

    if (this.puedeProcesarVacante) {
      this.buildRHStrings();
    }

    this.salario_inicial_rc = this.salario_inicial_rc?.toString() ?? '';
    this.salario_final_rc   = this.salario_final_rc?.toString() ?? '';

    const formdata = new FormData();
    formdata.append('estado_rol_reporte', this.estado_reporte);
    formdata.append('id_usuario', this.id_usuario);
    formdata.append('fecha_inicial', this.fecha_inicial);

    // Perfil del puesto
    formdata.append('nombre_puesto', this.nombre_puesto);
    formdata.append('tipo_puesto', this.tipo_puesto);
    formdata.append('tipo_vacante', this.tipo_vacante);
    formdata.append('sexo_rc', this.sexo_rc);
    formdata.append('edad_rc', this.edad_rc);
    formdata.append('estado_civil_rc', this.estado_civil_rc);
    formdata.append('carrera_rc', this.carrera_rc);
    formdata.append('experiencia_rc', this.experiencia_rc);
    formdata.append('habilidades_rc', this.habilidades_rc);
    formdata.append('conocimiento_rc', this.conocimiento_rc);
    formdata.append('funciones_rc', this.funciones_rc);
    formdata.append('observaciones_rc', this.observaciones_rc);

    // RH
    formdata.append('tipo_contrato_rc',   this.tipo_contrato_rc || '');
    formdata.append('salario_inicial_rc', this.salario_inicial_rc || '');
    formdata.append('salario_final_rc',   this.salario_final_rc || '');
    formdata.append('jornada_rc',         this.jornada_rc || '');
    formdata.append('ubicacion_rc',       this.ubicacion_rc || '');
    formdata.append('rh_area',            this.rh_area || '');

    this.valid_form_success = false;
    this.text_validation = null;

    this.ReclutamientoService.storeReclutamiento(formdata).subscribe((resp: any) => {
      if (resp?.message == 403) this.text_validation = resp.message_text;
      this.valid_form_success = true;
      this.resetForm();
    });
  }

  private resetForm() {
    // Perfil del puesto
    this.nombre_puesto = '';
    this.tipo_puesto = '';
    this.tipo_vacante = '';
    this.sexo_rc = '';
    this.edad_rc = '';
    this.carrera_rc = '';
    this.experiencia_rc = '';
    this.habilidades_rc = '';
    this.conocimiento_rc = '';
    this.funciones_rc = '';
    this.estado_civil_rc = '';
    this.observaciones_rc = '';

    // Aux RH UI
    this.rh_area = '';
    this.rh_contrato_sel = '';
    this.rh_contrato_otro = '';
    this.rh_contrato_por = '';
    this.rh_jornada_sel = '';
    this.rh_jornada_otro = '';
    this.rh_ubi_sel = '';
    this.rh_ubi_otro = '';

    // RH
    this.tipo_contrato_rc = '';
    this.jornada_rc = '';
    this.ubicacion_rc = '';
    this.salario_inicial_rc = '';
    this.salario_final_rc = '';
  }

  disabled() {
    this.valid_form = false;
    this.valid_form_success = false;
    this.text_validation = null;
  }
}
