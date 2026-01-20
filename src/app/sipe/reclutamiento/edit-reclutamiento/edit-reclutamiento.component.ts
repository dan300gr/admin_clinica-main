import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ReclutamientoService } from '../service/reclutamiento.service';
import { HasPermisoService } from 'src/app/shared/directives/has-permiso.service';

interface data { value: string; }

@Component({
  selector: 'app-edit-reclutamiento',
  templateUrl: './edit-reclutamiento.component.html',
  styleUrls: ['./edit-reclutamiento.component.scss']
})
export class EditReclutamientoComponent implements OnInit {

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

  // RH
  public tipo_contrato_rc: string = '';
  public jornada_rc: string = '';
  public ubicacion_rc: string = '';
  public salario_inicial_rc: string = '';
  public salario_final_rc: string = '';

  // UI/validación
  valid_form = false;
  valid_form_success = false;
  text_validation: any = null;

  public sexo_select: data[] = [
    { value: 'Masculino' },
    { value: 'Femenino' },
    { value: 'Ambos' },
  ];

  // Selectores auxiliares RH
  public rh_area: string = '';

  // Contrato
  public rh_contrato_sel: string = '';
  public rh_contrato_otro: string = '';
  public rh_contrato_por: string = '';

  // Jornada
  public rh_jornada_sel: string = '';
  public rh_jornada_otro: string = '';

  // Ubicación
  public rh_ubi_sel: string = '';
  public rh_ubi_otro: string = '';

  reclutamiento_id: any;

  constructor(
    public ReclutamientoService: ReclutamientoService,
    public activedRoute: ActivatedRoute,
    public hasPermiso: HasPermisoService,
  ) {}

  ngOnInit(): void {
    this.activedRoute.params.subscribe((resp: any) => {
      this.reclutamiento_id = resp.id;
      this.showIlustracion();
    });
  }

  // Permisos
  get puedeProcesarVacante(): boolean {
    return this.hasPermiso.hasPermiso(['procesar_vacante'], this.ReclutamientoService.authservice?.user);
  }

  private buildRHStrings(): void {
    // tipo_contrato_rc
    switch (this.rh_contrato_sel) {
      case 'DET_1M':    this.tipo_contrato_rc = 'DETERMINADO 1 MES'; break;
      case 'DET_3M':    this.tipo_contrato_rc = 'DETERMINADO 3 MESES'; break;
      case 'DET_OTRO':  this.tipo_contrato_rc = `DETERMINADO OTRO: ${this.rh_contrato_otro || ''}`.trim(); break;
      case 'IND_INMED': this.tipo_contrato_rc = 'INDETERMINADO INMEDIATO'; break;
      case 'IND_POR':   this.tipo_contrato_rc = `INDETERMINADO POR: ${this.rh_contrato_por || ''}`.trim(); break;
      default:          this.tipo_contrato_rc = '';
    }

    // jornada_rc
    if (this.rh_jornada_sel === 'LV') this.jornada_rc = 'L - V';
    else if (this.rh_jornada_sel === 'LS') this.jornada_rc = 'L - S';
    else if (this.rh_jornada_sel === 'OTRO') this.jornada_rc = `OTRO: ${this.rh_jornada_otro || ''}`.trim();
    else this.jornada_rc = '';

    // ubicacion_rc
    if (this.rh_ubi_sel === 'CORPORATIVO') this.ubicacion_rc = 'CORPORATIVO';
    else if (this.rh_ubi_sel === 'DOMICILIO') this.ubicacion_rc = 'DOMICILIO';
    else if (this.rh_ubi_sel === 'OTRO') this.ubicacion_rc = `OTRO: ${this.rh_ubi_otro || ''}`.trim();
    else this.ubicacion_rc = '';
  }

  // Parseo desde API 
  private parseRHStringsFromApi(resp: any): void {
    // Salarios
    this.salario_inicial_rc = resp.reporte?.salario_inicial_rc ?? '';
    this.salario_final_rc   = resp.reporte?.salario_final_rc ?? '';

    // Contrato
    const tc = (resp.reporte?.tipo_contrato_rc ?? '').toString().trim();
    this.tipo_contrato_rc = tc;
    if (tc.startsWith('DETERMINADO 1 MES')) this.rh_contrato_sel = 'DET_1M';
    else if (tc.startsWith('DETERMINADO 3 MESES')) this.rh_contrato_sel = 'DET_3M';
    else if (tc.startsWith('DETERMINADO OTRO:')) {
      this.rh_contrato_sel = 'DET_OTRO';
      this.rh_contrato_otro = tc.replace('DETERMINADO OTRO:', '').trim();
    } else if (tc.startsWith('INDETERMINADO INMEDIATO')) this.rh_contrato_sel = 'IND_INMED';
    else if (tc.startsWith('INDETERMINADO POR:')) {
      this.rh_contrato_sel = 'IND_POR';
      this.rh_contrato_por = tc.replace('INDETERMINADO POR:', '').trim();
    } else {
      this.rh_contrato_sel = '';
      this.rh_contrato_otro = '';
      this.rh_contrato_por = '';
    }

    // Jornada
    const jr = (resp.reporte?.jornada_rc ?? '').toString().trim();
    this.jornada_rc = jr;
    if (jr === 'L - V') this.rh_jornada_sel = 'LV';
    else if (jr === 'L - S') this.rh_jornada_sel = 'LS';
    else if (jr.startsWith('OTRO:')) {
      this.rh_jornada_sel = 'OTRO';
      this.rh_jornada_otro = jr.replace('OTRO:', '').trim();
    } else {
      this.rh_jornada_sel = '';
      this.rh_jornada_otro = '';
    }

    // Ubicación
    const ub = (resp.reporte?.ubicacion_rc ?? '').toString().trim();
    this.ubicacion_rc = ub;
    if (ub === 'CORPORATIVO') this.rh_ubi_sel = 'CORPORATIVO';
    else if (ub === 'DOMICILIO') this.rh_ubi_sel = 'DOMICILIO';
    else if (ub.startsWith('OTRO:')) {
      this.rh_ubi_sel = 'OTRO';
      this.rh_ubi_otro = ub.replace('OTRO:', '').trim();
    } else {
      this.rh_ubi_sel = '';
      this.rh_ubi_otro = '';
    }

    // Área RH
    this.rh_area = resp.reporte?.rh_area ?? '';
  }

  // Carga de datos
  showIlustracion() {
    this.ReclutamientoService.showReclutamiento(this.reclutamiento_id).subscribe((resp: any) => {
      this.nombre_puesto    = resp.reporte?.nombre_puesto ?? '';
      this.tipo_puesto      = resp.reporte?.tipo_puesto ?? '';
      this.tipo_vacante     = resp.reporte?.tipo_vacante ?? '';
      this.sexo_rc          = resp.reporte?.sexo_rc ?? '';
      this.edad_rc          = resp.reporte?.edad_rc ?? '';
      this.estado_civil_rc  = resp.reporte?.estado_civil ?? resp.reporte?.estado_civil_rc ?? '';
      this.carrera_rc       = resp.reporte?.carrera_rc ?? '';
      this.experiencia_rc   = resp.reporte?.experiencia_rc ?? '';
      this.habilidades_rc   = resp.reporte?.habilidades_rc ?? '';
      this.conocimiento_rc  = resp.reporte?.conocimiento_rc ?? '';
      this.funciones_rc     = resp.reporte?.funciones_rc ?? '';
      this.observaciones_rc = resp.reporte?.rolreporte?.observaciones ?? resp.reporte?.observaciones_rc ?? '';
      this.fecha_inicial    = resp.reporte?.fecha_inicial ?? '';

      this.parseRHStringsFromApi(resp);
    });
  }

  // Guardar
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
    formdata.append('observaciones_rc', this.observaciones_rc || '');

    // RH 
    formdata.append('tipo_contrato_rc',   this.tipo_contrato_rc || '');
    formdata.append('salario_inicial_rc', this.salario_inicial_rc || '');
    formdata.append('salario_final_rc',   this.salario_final_rc || '');
    formdata.append('jornada_rc',         this.jornada_rc || '');
    formdata.append('ubicacion_rc',       this.ubicacion_rc || '');
    formdata.append('rh_area',            this.rh_area || '');

    this.valid_form_success = false;
    this.text_validation = null;

    this.ReclutamientoService.editReclutamiento(formdata, this.reclutamiento_id).subscribe((resp: any) => {
      if (resp?.message == 403) {
        this.text_validation = resp?.message_text;
        return;
      }
      this.valid_form_success = true;
      this.showIlustracion();
    });
  }

  disabled() {
    this.valid_form = false;
    this.valid_form_success = false;
    this.text_validation = null;
  }
}
