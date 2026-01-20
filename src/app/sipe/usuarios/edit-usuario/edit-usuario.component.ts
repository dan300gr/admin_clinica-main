import { Component } from '@angular/core';
import { UsuariosService } from '../service/usuarios.service';
import { ActivatedRoute } from '@angular/router';

interface data {
  value: string;
}

@Component({
  selector: 'app-edit-usuario',
  templateUrl: './edit-usuario.component.html',
  styleUrls: ['./edit-usuario.component.scss']
})
export class EditUsuarioComponent {
  public nombre: string = "";
  public ap_pa: string = "";
  public ap_ma: string = "";
  public fecha_nacimiento: string = "";
  public genero: number = 1;
  public fecha_ingreso: string = "";
  public estado_civil: string = "";
  public direccion: string = "";
  public departamentos: any = [];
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

  usuario_id: any;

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

  constructor(
    public usuarioService: UsuariosService,
    public activedRoute: ActivatedRoute,
  ) {

  }
  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    this.activedRoute.params.subscribe((resp: any) => {
      // console.log(resp.id);
      this.usuario_id = resp.id;
    });

    this.showUsuario();

    this.usuarioService.listConfig().subscribe((resp: any) => {
      // console.log(resp);
      this.roles = resp.roles;
      this.empresas = resp.empresas
      this.departamentos = new Set(resp.areas.map((item: any) => item.area));

    })
  }

  showUsuario() {
    this.usuarioService.showUsuario(this.usuario_id).subscribe((resp: any = []) => {
      console.log(resp);
      this.nombre = resp.usuario.name;
      this.ap_pa = resp.usuario.app_paterno;
      this.ap_ma = resp.usuario.app_materno;
      this.fecha_nacimiento = new Date(resp.usuario.fecha_nacimiento).toISOString();
      this.genero = resp.usuario.sexo;
      this.departamento = resp.usuario.departamento;
      this.estado_civil = resp.usuario.estado_civil;
      this.direccion = resp.usuario.direccion;
      this.puesto = resp.usuario.puesto;
      this.tipo_contratacion = resp.usuario.tipo_contratacion;
      this.email = resp.usuario.email;
      this.id_empresa = resp.usuario.id_empresa;
      this.numero_cel = resp.usuario.telefono;
      // this.contrasenia = resp.usuario.telefono;
      this.selectedValue = resp.usuario.role.id;
      this.fecha_ingreso = new Date(resp.usuario.fecha_ingreso).toISOString();
      // console.log(resp.usuario.fecha_ingreso, this.fecha_nacimiento,this.fecha_ingreso);
      // this.imagen_logo = resp.empresa.imagen_logo;
      this.imagen_prev = resp.usuario.foto;

      this.dias_vacaciones = resp.usuario.dias_vacaciones ?? '';
      this.incremento_dias = resp.usuario.dias_vacaciones_aumento_anual ?? '';

      let nombre = resp.usuario.familiar.nombre_familiar.split(' ');
      console.log(nombre);
      // YA NOMAS FALTA QUE SE UPDATE BIEN
      this.ap_ma_emergencia = nombre.splice(nombre.length - 1, 1);
      this.ap_pa_emergencia = nombre.splice(nombre.length - 1, 1);
      this.nombre_emergencia = nombre.join(' ');
      this.num_emergencia = resp.usuario.familiar.telefono_familiar;
      this.parentesco = resp.usuario.familiar.parentesco;
    })
  }

  save() {
    if (this.contrasenia != this.conf_contra) {
      this.text_validation = "Las contraseñas no coinciden";
      return;
    }

    let formdata = new FormData();

    // this.fecha_ingreso = new Date(this.fecha_ingreso).toLocaleDateString('en-GB') + ' 00:00:00
    // this.fecha_ingreso = new Date(this.fecha_ingreso).toLocaleDateString('en-GB') + ' 00:00:00

    console.log(new Date(this.fecha_ingreso).toISOString().split('T')[0]);

    formdata.append("name", this.nombre);
    formdata.append("app_paterno", this.ap_pa);
    formdata.append("app_materno", this.ap_ma);
    formdata.append("fecha_nacimiento", new Date(this.fecha_nacimiento).toISOString().split('T')[0] + ' 00:00:00');
    formdata.append("sexo", this.genero + '');
    formdata.append("fecha_ingreso", new Date(this.fecha_ingreso).toISOString().split('T')[0] + ' 00:00:00');
    formdata.append("estado_civil", this.estado_civil);
    formdata.append("direccion", this.direccion);
    formdata.append("departamento", this.departamento);
    formdata.append("puesto", this.puesto);
    formdata.append("tipo_contratacion", this.tipo_contratacion);
    formdata.append("email", this.email);
    formdata.append("id_empresa", this.id_empresa);
    formdata.append("role_id", this.selectedValue);
    formdata.append("telefono", this.numero_cel);

    formdata.append("nombre_emergencia", `${this.nombre_emergencia} ${this.ap_pa_emergencia} ${this.ap_ma_emergencia}`);
    formdata.append("parentesco", this.parentesco);
    formdata.append("num_emergencia", this.num_emergencia);
    formdata.append("dias_vacaciones", this.dias_vacaciones);
    formdata.append("dias_aumento_vacaciones_anual", this.incremento_dias);
    if (this.contrasenia) {
      formdata.append("password", this.contrasenia);
    }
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
    this.usuarioService.editUsuario(formdata, this.usuario_id).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.text_validation = resp.message_text;
      }
      this.valid_form_success = true;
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
