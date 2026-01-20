import { Component } from '@angular/core';
import { UsuariosService } from '../service/usuarios.service';

interface data {
  value: string;
}
@Component({
  selector: 'app-add-usuario',
  templateUrl: './add-usuario.component.html',
  styleUrls: ['./add-usuario.component.scss']
})
export class AddUsuarioComponent {
  public nombre: string = "";
  public ap_pa: string = "";
  public ap_ma: string = "";
  public fecha_nacimiento: string = "";
  public genero: number = 1;
  public fecha_ingreso: string = "";
  public estado_civil: string = "";
  public direccion: string = "";
  public departamento: string = "";
  public puesto: string = "";
  public tipo_contratacion: string = "";
  public email: string = "";
  public id_empresa: string = "";
  public numero_cel: string = "";
  public contrasenia: string = "";
  public conf_contra: string = "";

  public dias_vacaciones: string = '';
  public incremento_dias: string = '';

  public nombre_emergencia: string = "";
  public ap_pa_emergencia: string = "";
  public ap_ma_emergencia: string = "";
  public parentesco: string = "";
  public num_emergencia: string = "";

  public imagen: any;
  public imagen_prev: any = "assets/img/user-06.jpg";

  public roles: any = [];
  public empresas: any = [];

  valid_form: boolean = false;
  valid_form_success: boolean = false;
  text_validation: any = null;


  public selectedValue !: string;

  civil_select: data[] = [
    { value: 'Soltero' },
    { value: 'Casado' },
    { value: 'Unión libre' },
    { value: 'Divorciado' },
    { value: 'Viudo' },
  ];
  tipo_trabajo_select: data[] = [
    { value: 'Tiempo indeterminado' },
    { value: 'Tiempo determinado (temporal)' },
    { value: 'Por obra o proyecto' },
  ];
  areas: any = [];

  constructor(
    public usuarioService: UsuariosService,
  ) {

  }
  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    this.usuarioService.listConfig().subscribe((resp: any) => {
      console.log(resp);
      this.areas = new Set(resp.areas.map((item: any) => item.area));
      this.roles = resp.roles;
      this.empresas = resp.empresas
    })
  }

  save() {
    // console.log(this.tipo_contratacion, this.selectedValue, this.id_empresa, this.estado_civil);

    if (this.contrasenia != this.conf_contra) {
      this.text_validation = "Las contraseñas no coinciden";
      return;
    }

    let formdata = new FormData();
    formdata.append("name", this.nombre);
    formdata.append("app_paterno", this.ap_pa);
    formdata.append("app_materno", this.ap_ma);
    formdata.append("fecha_nacimiento", this.fecha_nacimiento);
    formdata.append("sexo", this.genero + '');
    formdata.append("fecha_ingreso", this.fecha_ingreso);
    formdata.append("estado_civil", this.estado_civil);
    formdata.append("direccion", this.direccion);
    formdata.append("departamento", this.departamento);
    formdata.append("puesto", this.puesto);
    formdata.append("tipo_contratacion", this.tipo_contratacion);
    formdata.append("email", this.email);
    formdata.append("id_empresa", this.id_empresa);
    formdata.append("role_id", this.selectedValue);
    formdata.append("telefono", this.numero_cel);
    formdata.append("password", this.contrasenia);
    formdata.append("nombre_emergencia", this.nombre_emergencia);
    formdata.append("ap_pa_emergencia", this.ap_pa_emergencia);
    formdata.append("ap_ma_emergencia", this.ap_ma_emergencia);
    formdata.append("parentesco", this.parentesco);
    formdata.append("num_emergencia", this.num_emergencia);
    formdata.append("dias_vacaciones", this.dias_vacaciones);
    formdata.append("dias_vacaciones_aumento_anual", this.incremento_dias);
    if (this.imagen) {
      formdata.append("imagen", this.imagen);
    }

    this.valid_form = false;
    formdata.forEach((value, key) => {//fecha, vacaciones, true
      if (!value) {
        this.valid_form = true;
        console.log(`${key} está vacío`);
      }
    });
    if (this.valid_form) {
      return;
    }

    this.valid_form_success = false;
    this.text_validation = null;
    this.usuarioService.storeUsuario(formdata).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.text_validation = resp.message_text;
      }
      this.valid_form_success = true;
      this.nombre = "";
      this.ap_pa = "";
      this.ap_ma = "";
      this.fecha_nacimiento = "";
      this.genero = 1;
      this.fecha_ingreso = "";
      this.estado_civil = "";
      this.direccion = "";
      this.departamento = "";
      this.puesto = "";
      this.tipo_contratacion = "";
      this.email = "";
      this.numero_cel = "";
      this.contrasenia = "";
      this.conf_contra = "";
      this.selectedValue = "";
      this.id_empresa = "";
      this.nombre_emergencia = "";
      this.ap_pa_emergencia = "";
      this.ap_ma_emergencia = "";
      this.parentesco = "";
      this.num_emergencia = "";

      this.imagen = null;
      this.imagen_prev = null;
    });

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
