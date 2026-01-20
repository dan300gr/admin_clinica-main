import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { UsuariosService } from '../service/usuarios.service';
import { HasPermisoService } from 'src/app/shared/directives/has-permiso.service';

type Id = number | string;

@Component({
  selector: 'app-encuesta-usuario',
  templateUrl: './encuesta-usuario.component.html',
  styleUrls: ['./encuesta-usuario.component.scss']
})
export class EncuestaUsuarioComponent implements OnInit {

  //  Contexto de perfil
  public idUsuarioPerfil: number | null = null;

  // Registro actual (sincronizado con backend)
  public renovacion_selected: any = null;

  // Catálogos
  public usersOptions: Array<{ id: number; nombre: string }> = [];


  getNombreUsuario(): string {

  const r = this.renovacion_selected;
  if (r?.nameuser && String(r.nameuser).trim()) return r.nameuser;

  const id = (r?.id_usuario ?? this.idUsuarioPerfil);
  const match = this.usersOptions.find(u => Number(u.id) === Number(id));
  return match?.nombre || '-';
}


  //  Modelos editables
  public rh = {
    fecha_solicitud: '',
    puesto: '',
    id_jefe_inmediato: null as number | null,
    id_titular_area: null as number | null,
    fecha_ingreso: '',
    salario_contratacion: null as number | null,
    salario_renovacion: null as number | null,
    fecha_vencimiento: '',
    lugar_actividades: '',
    nss: '',
    fecha_renov_alta_imss: '',
    observaciones: '',
    aprobado_coordinador_rh: false
  };

  public area = {
    fecha_recepcion: '',
    contrato_determinado: null as boolean | null,
    duracion_meses: null as number | null,
    contrato_indeterminado: null as ('inmediato'|'a_la_renovacion'|null),
    prestaciones: null as boolean | null,
    terminacion_contrato: null as boolean | null,
    aprobado_jefe_inmediato: false,
    aprobado_direccion_area: false
  };

  public fiscal = {
    empresa_autorizada: '',
    alta_imss: null as boolean | null,
    vsm_autorizado: null as number | null,
    salario_autorizado: null as number | null,
  };

  // Estados generales
  public user: any = null;
  public loading = false;
  public saving  = false;

  // Mensajes
  public text_validation_success: string | null = null;
  public text_validation: string | null = null;
  public valid: string | null = null;
  public valid_success: string | null = null;

  constructor(
    private route: ActivatedRoute,
    public usuariosService: UsuariosService,
    public hasPermiso: HasPermisoService
  ) {}

  //  INIT
  ngOnInit(): void {
    try {
      const USER = localStorage.getItem('user');
      this.user = USER ? JSON.parse(USER) : null;
    } catch { this.user = null; }

    const raw =
      this.route.snapshot.paramMap.get('id') ||
      this.route.snapshot.paramMap.get('id_usuario') ||
      this.route.snapshot.queryParamMap.get('id') ||
      (history.state && (history.state.id as any));

    this.idUsuarioPerfil = this.toIdNumber(raw);

    // Cargar catálogo de usuarios
    this.loadUsersOptions();

    // Cargar o crear contrato del usuario
    this.loadOrCreateForUser();
  }

  //  Helpers
  private toIdNumber(v: any): number | null {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }

  private setMsgs(ok?: string|null, warn?: string|null, err?: string|null) {
    this.text_validation_success = ok ?? null;
    this.valid_success = ok ?? null;
    this.text_validation = warn ?? null;
    this.valid = err ?? null;
  }

  disabled() { this.setMsgs(null, null, null); }

  // Normaliza a 'YYYY-MM-DD'  // 2025-12-31
  private toDateInput(d: any): string {
    if (!d) return '';
    const s = String(d);
    if (s.includes('T')) return s.slice(0, 10);
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
    const dt = new Date(s);
    if (isNaN(+dt)) return '';
    const yyyy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  // Convierte valor de input a 'YYYY-MM-DD' o null
  private toDateOrNull(s: any): string | null {
    if (!s) return null;
    const v = String(s).trim();
    return v ? v.slice(0, 10) : null;
  }

  // Nombre completo
  private nombreCompleto(u: any): string {
    const n = u?.name ?? u?.nombre ?? '';
    const p = u?.app_paterno ?? '';
    const m = u?.app_materno ?? '';
    return [n, p, m].filter(Boolean).join(' ');
  }

  // Carga de catálogo de usuarios para jefe inmediato / titular de área
  private loadUsersOptions(): void {
    this.usuariosService.listUsers().subscribe({
      next: (resp: any) => {
        const arr = resp?.usuarios?.data ?? resp?.usuarios ?? resp?.data ?? resp ?? [];
        const list = Array.isArray(arr) ? arr : [];
        this.usersOptions = list.map((u: any) => ({
          id: Number(u.id),
          nombre: this.nombreCompleto(u) || (u.email ?? `Usuario ${u.id}`)
        }));
      },
      error: () => { }
    });
  }

  /** Normaliza la respuesta del backend y regresa un contrato o null */
  private pickContrato(resp: any): any | null {
    if (resp?.contrato?.data) return resp.contrato.data;
    if (resp?.contrato && !Array.isArray(resp.contrato)) return resp.contrato;
    if (resp?.renovacion_contrato?.data && Array.isArray(resp.renovacion_contrato.data)) {
      return resp.renovacion_contrato.data[0] || null;
    }
    if (resp?.data && Array.isArray(resp.data)) return resp.data[0] || null;
    if (Array.isArray(resp)) return resp[0] || null;
    if (resp && typeof resp === 'object' && (resp.id_contrato || resp.id_usuario)) return resp;
    return null;
  }

  //  Helpers
  private putIfPresent(obj: any, key: string, value: any) {
    // Incluye números, booleanos y strings no vacíos
    if (typeof value === 'boolean' || typeof value === 'number') {
      obj[key] = value;
    } else if (value !== null && value !== undefined) {
      const s = String(value).trim();
      if (s !== '') obj[key] = value;
    }
  }
  private putDateIfPresent(obj: any, key: string, raw: any) {
    const v = this.toDateOrNull(raw);
    if (v) obj[key] = v;
  }

  //  Carga principal
  private loadOrCreateForUser() {
    if (this.idUsuarioPerfil === null) {
      this.valid = 'No se encontró el ID del usuario del perfil.';
      return;
    }

    this.loading = true;

    this.usuariosService.getRenovacionesByUsuario(this.idUsuarioPerfil).subscribe({
      next: (resp: any) => {
        const contrato = this.pickContrato(resp);
        if (contrato) {
          this.renovacion_selected = contrato;
          this.hidratarModelosDesdeServer(contrato);
        } else {
          this.createForUser(this.idUsuarioPerfil!);
        }
        this.loading = false;
      },
      error: (e: any) => {
        if (e?.status === 404) {
          this.createForUser(this.idUsuarioPerfil!);
        } else {
          this.valid = 'No se pudo cargar la renovación del usuario.';
        }
        this.loading = false;
      }
    });
  }

  private createForUser(idUsuario: number) {
    this.usuariosService.createRenovacion({ id_usuario: idUsuario }).subscribe({
      next: (resp: any) => {
        const c = this.pickContrato(resp);
        if (c) {
          this.renovacion_selected = c;
          this.hidratarModelosDesdeServer(c);
          this.valid_success = 'Renovación creada para el usuario.';
        } else {
          this.valid = 'No se pudo crear la renovación.';
        }
      },
    });
  }

  private hidratarModelosDesdeServer(d: any) {
    // IDs
    const idJefe = (d?.id_jefe_inmediato ?? d?.jefe_inmediato?.id_usuario ?? null);
    const idTit  = (d?.id_titular_area   ?? d?.titular_area?.id_usuario   ?? null);

    // RH
    this.rh = {
      fecha_solicitud:       this.toDateInput(d.fecha_solicitud),
      puesto:                d.puesto || '',
      id_jefe_inmediato:     (idJefe != null ? Number(idJefe) : null),
      id_titular_area:       (idTit  != null ? Number(idTit)  : null),
      fecha_ingreso:         this.toDateInput(d.fecha_ingreso),
      salario_contratacion:  d.salario_contratacion ?? null,
      salario_renovacion:    d.salario_renovacion ?? null,
      fecha_vencimiento:     this.toDateInput(d.fecha_vencimiento),
      lugar_actividades:     d.lugar_actividades || '',
      nss:                   d.nss || '',
      fecha_renov_alta_imss: this.toDateInput(d.fecha_renov_alta_imss),
      observaciones:         d.observaciones || '',
      aprobado_coordinador_rh: !!d.aprobado_coordinador_rh
    };

    // Área
    this.area = {
      fecha_recepcion:        this.toDateInput(d.fecha_recepcion),
      contrato_determinado:   d.contrato_determinado ?? null,
      duracion_meses:         d.duracion_meses ?? null,
      contrato_indeterminado: d.contrato_indeterminado ?? null,
      prestaciones:           d.prestaciones ?? null,
      terminacion_contrato:   d.terminacion_contrato ?? null,
      aprobado_jefe_inmediato:   !!d.aprobado_jefe_inmediato,
      aprobado_direccion_area:   !!d.aprobado_direccion_area
    };

    // Fiscal
    this.fiscal = {
      empresa_autorizada: d.empresa_autorizada || '',
      alta_imss:          d.alta_imss ?? null,
      vsm_autorizado:     d.vsm_autorizado ?? null,
      salario_autorizado: d.salario_autorizado ?? null
    };
  }

  //  Guardar por sección
  saveSection(section: 'rh' | 'area' | 'fiscal') {
    if (this.idUsuarioPerfil === null) {
      this.valid = 'No hay usuario destino.';
      return;
    }

    // Construye payload sin enviar fechas vacías
    const payload: any = {};

    if (section === 'rh') {
      if (this.rh.nss) this.rh.nss = (this.rh.nss + '').trim();

      const jefeId = this.rh.id_jefe_inmediato != null ? Number(this.rh.id_jefe_inmediato) : null;
      const titId  = this.rh.id_titular_area   != null ? Number(this.rh.id_titular_area)   : null;

      // Fechas
      this.putDateIfPresent(payload, 'fecha_solicitud',       this.rh.fecha_solicitud);
      this.putDateIfPresent(payload, 'fecha_ingreso',         this.rh.fecha_ingreso);
      this.putDateIfPresent(payload, 'fecha_vencimiento',     this.rh.fecha_vencimiento);
      this.putDateIfPresent(payload, 'fecha_renov_alta_imss', this.rh.fecha_renov_alta_imss);

      // Campos
      this.putIfPresent(payload, 'puesto',               this.rh.puesto || null);
      this.putIfPresent(payload, 'id_jefe_inmediato',    jefeId);
      this.putIfPresent(payload, 'id_titular_area',      titId);
      this.putIfPresent(payload, 'salario_contratacion', this.rh.salario_contratacion);
      this.putIfPresent(payload, 'salario_renovacion',   this.rh.salario_renovacion);
      this.putIfPresent(payload, 'lugar_actividades',    this.rh.lugar_actividades || null);
      this.putIfPresent(payload, 'nss',                  this.rh.nss || null);
      this.putIfPresent(payload, 'observaciones',        this.rh.observaciones || null);

      // Guardar cuenta como aprobado
      payload.aprobado_coordinador_rh = true;

    } else if (section === 'area') {

      // Fecha
      this.putDateIfPresent(payload, 'fecha_recepcion', this.area.fecha_recepcion);

      // Reglas del tipo de contrato
      if (this.area.contrato_determinado === true) {
        // Determinado: duracion_meses debe ir si está capturado
        this.putIfPresent(payload, 'contrato_determinado', true);
        this.putIfPresent(payload, 'duracion_meses', this.area.duracion_meses);
        // No tocar contrato_indeterminado si está vacío
      } else if (this.area.contrato_determinado === false) {
        this.putIfPresent(payload, 'contrato_determinado', false);
        this.putIfPresent(payload, 'contrato_indeterminado', this.area.contrato_indeterminado || null);
        // Si es indeterminado, no enviar duracion_meses
      } else {

      }

      // Otros
      if (this.area.prestaciones !== null) payload.prestaciones = this.area.prestaciones;
      if (this.area.terminacion_contrato !== null) payload.terminacion_contrato = this.area.terminacion_contrato;

      // Guardar cuenta como aprobado
      if (typeof this.area.aprobado_jefe_inmediato === 'boolean') {
        payload.aprobado_jefe_inmediato = this.area.aprobado_jefe_inmediato || true;
      } else {
        payload.aprobado_jefe_inmediato = true;
      }
      if (typeof this.area.aprobado_direccion_area === 'boolean') {
        payload.aprobado_direccion_area = this.area.aprobado_direccion_area || true;
      } else {
        payload.aprobado_direccion_area = true;
      }

    } else {
      // FISCAL
      this.putIfPresent(payload, 'empresa_autorizada', this.fiscal.empresa_autorizada || null);
      if (this.fiscal.alta_imss !== null) payload.alta_imss = this.fiscal.alta_imss;
      this.putIfPresent(payload, 'vsm_autorizado', this.fiscal.vsm_autorizado);
      this.putIfPresent(payload, 'salario_autorizado', this.fiscal.salario_autorizado);

      // Guardar cuenta como validado
      if (payload.alta_imss === undefined) payload.alta_imss = true;
    }

    this.saving = true;
    this.setMsgs();

    const idContrato = this.toIdNumber(this.renovacion_selected?.id_contrato);

    if (idContrato !== null) {
      // UPDATE /renovacioncontrato/{id}
      this.usuariosService.updateRenovacion(idContrato, payload).subscribe({
        next: (resp: any) => this.onSaved(resp),
        error: () => this.onSaveError()
      });
    } else {
      // CREATE con id_usuario + payload de la sección
      const firstPayload = { id_usuario: this.idUsuarioPerfil, ...payload };
      this.usuariosService.createRenovacion(firstPayload).subscribe({
        next: (resp: any) => this.onSaved(resp),
        error: () => this.onSaveError(
          'Error al crear. Si tu BD exige jefe/titular NOT NULL, captura esos IDs en RH y vuelve a guardar.'
        )
      });
    }
  }

  private onSaved(resp: any) {
    this.text_validation_success = 'Guardado correctamente.';
    const c = this.pickContrato(resp);
    if (c) {
      this.renovacion_selected = c;
      this.hidratarModelosDesdeServer(c);
    } else {
      this.loadOrCreateForUser();
    }
    this.saving = false;
  }

  private onSaveError(msg?: string) {
    this.valid = msg || 'Error al guardar los datos.';
    this.saving = false;
  }

  //  Timeline visual
  private computeFlags(data: any) {
    if (!data) return { rh: false, area: false, fiscal: false, final: false };
    const rh = !!data.aprobado_coordinador_rh
      || !!data.fecha_solicitud || !!data.puesto || !!data.fecha_ingreso
      || data.salario_contratacion != null || data.salario_renovacion != null
      || !!data.fecha_vencimiento || !!data.lugar_actividades
      || !!data.nss || !!data.fecha_renov_alta_imss || !!data.observaciones;

    const area = !!data.fecha_recepcion
      || data.contrato_determinado === 1 || data.contrato_determinado === true
      || !!data.contrato_indeterminado
      || data.terminacion_contrato === 1 || data.terminacion_contrato === true
      || data.prestaciones === 1 || data.prestaciones === true
      || data.aprobado_jefe_inmediato === 1 || data.aprobado_jefe_inmediato === true
      || data.aprobado_direccion_area === 1 || data.aprobado_direccion_area === true;

    const fiscal = !!data.empresa_autorizada
      || data.alta_imss === 1 || data.alta_imss === true
      || (data.vsm_autorizado !== null && data.vsm_autorizado !== undefined)
      || (data.salario_autorizado !== null && data.salario_autorizado !== undefined);

    const final = rh && area && fiscal;
    return { rh, area, fiscal, final };
  }

  getTimelineSteps(data: any): Array<{ nombre: string; activo: boolean; color: string }> {
    const f = this.computeFlags(data);
    return [
      { nombre: 'RH',            activo: f.rh,     color: '#fff9a2ff' },
      { nombre: 'Área',          activo: f.area,   color: '#ffc972' },
      { nombre: 'Fiscal/Contab', activo: f.fiscal, color: '#b47ecb' },
      { nombre: 'Finalizado',    activo: f.final,  color: '#27ae60' }
    ];
  }

  // Badges de aprobado por sección
  get rhAprobado(): boolean {
    return !!this.renovacion_selected?.aprobado_coordinador_rh;
  }
  get areaAprobado(): boolean {
    return !!this.renovacion_selected?.aprobado_jefe_inmediato && !!this.renovacion_selected?.aprobado_direccion_area;
  }
  get fiscalAprobado(): boolean {
    return this.renovacion_selected?.alta_imss === true;
  }

  //  Utilidad
  actualizarTabla() { this.loadOrCreateForUser(); }

  private today(): string {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  }
}
