import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { finalize, debounceTime } from 'rxjs/operators';
import { Subject, Subscription } from 'rxjs';

import { UsuariosService } from '../service/usuarios.service';
import { DataService } from 'src/app/shared/data/data.service';
import { RolesService } from 'src/app/sipe/roles/service/roles.service';
import { routes } from 'src/app/shared/routes/routes';
import { PermisosService } from 'src/app/sipe/permisos/service/permisos.service';
import { ReclutamientoService } from 'src/app/sipe/reclutamiento/service/reclutamiento.service';
import { MantenimientoService } from 'src/app/sipe/mantenimiento/service/mantenimiento.service';
import { ListInventarioService } from 'src/app/sipe/inventario/list-inventario/service/list-inventario.service';
import { ViaticosService } from 'src/app/sipe/viaticos/service/viaticos.service';
import { PaqueteriaService } from 'src/app/sipe/paqueteria/service/paqueteria.service';
import { ServehicularService } from 'src/app/sipe/servehicular/service/servehicular.service';
import { VisitasService } from 'src/app/sipe/visitas/service/visitas.service';
import { DiligenciasService } from 'src/app/sipe/diligencias/service/diligencias.service';
import { IlustracionesService } from 'src/app/sipe/ilustraciones/service/ilustraciones.service';
import { ComunicadosService } from 'src/app/sipe/comunicados/service/comunicados.service';
import { QuejasService } from 'src/app/sipe/quejas/service/quejas.service';
import { PoliticasService } from 'src/app/sipe/politicas/service/politicas.service';
import { SalaService } from 'src/app/sipe/sala/service/sala.service';
import { IncidenciasService } from 'src/app/sipe/incidencias/service/incidencias.service';

interface Reporte {
  folio: string | number;
  tipo: string;
  asunto?: string;
  descripcion?: string;
  estado: 'pendiente' | 'proceso' | 'resuelto' | 'cancelado' | string;
  fecha: string | Date | null;
}

interface ResumenEstados {
  pendiente: number;
  proceso: number;
  resuelto: number;
  cancelado: number;
  total: number;
}

@Component({
  selector: 'app-profile-usuario',
  templateUrl: './profile-usuario.component.html',
  styleUrls: ['./profile-usuario.component.scss']
})
export class ProfileUsuarioComponent implements OnInit, OnDestroy {

  sideBar: any = [];
  sideBarData: any[] = [];

  public routes = routes;
  public nombre: string = '';
  public ap_pa: string = '';
  public ap_ma: string = '';
  public fecha_nacimiento: string = '';
  public genero: number = 1;
  public fecha_ingreso: Date | null = null;
  public estado_civil: string = '';
  public direccion: string = '';
  public departamentos: any = [];
  public departamento: string = '';
  public puesto: string = '';
  public tipo_contratacion: string = '';
  public email: string = '';
  public id_empresa: string = '';
  public nombre_empresa: string = '';
  public numero_cel: string = '';
  public contrasenia: string = '';
  public conf_contra: string = '';

  public nombre_emergencia: string = '';
  public ap_pa_emergencia: any = '';
  public ap_ma_emergencia: any = '';
  public parentesco: string = '';
  public num_emergencia: string = '';

  public imagen: any;
  public foto: any = '';

  public id_rol: any;
  public roles: any = [];
  permissions: any = [];

  public empresas: any = [];

  usuario_id: any;

  public rol!: string;

  // ====== REPORTES ======
  filtros: {
    search: string;
    from: string;     // YYYY-MM-DD
    to: string;       // YYYY-MM-DD
    tipos: string[];
    estado: string;   // '', 'pendiente', 'proceso', 'resuelto', 'cancelado'
    groupBy: '' | 'tipo' | 'estado' | 'mes';
  } = {
    search: '',
    from: '',
    to: '',
    tipos: [],
    estado: '',
    groupBy: '',
  };

  ui = {
    vista: 'cards' as 'cards' | 'table',
    tipoOpen: false,
    tipoQuery: '',
    openGroups: {} as Record<string, boolean>,
    cargando: false,
    debugMsg: '' as string | null,
  };

  tiposReportes: string[] = [
    'Solicitudes',
    'Reclutamiento',
    'Soporte técnico',
    'Papelería/Insumos',
    'Gastos', 'Paquetería', 'Servicio vehicular', 'Visitas',
    'Sala de juntas', 'Diligencia', 'Diseño gráfico', 'Comunicados',
    'Quejas/Sugerencias', 'Políticas'
  ];

  estados = [
    { value: 'pendiente', label: 'Pendiente' },
    { value: 'proceso',   label: 'En proceso' },
    { value: 'resuelto',  label: 'Resuelto' },
    { value: 'cancelado', label: 'Cancelado' },
  ];

  // datasets unificados
  private reportesSolicitudes: Reporte[] = [];
  private reportesReclutamiento: Reporte[] = [];
  private reportesSoporte: Reporte[] = [];
  private reportesInsumos: Reporte[] = [];
  private reportesGastos: Reporte[] = [];
  private reportesPaqueteria: Reporte[] = [];
  private reportesVehicular: Reporte[] = [];
  private reportesVisitas: Reporte[] = [];
  private reportesSala: Reporte[] = [];
  private reportesDiligencias: Reporte[] = [];
  private reportesIlustraciones: Reporte[] = [];
  private reportesComunicados: Reporte[] = [];
  private reportesQuejas: Reporte[] = [];
  private reportesPoliticas: Reporte[] = [];

  todosReportes: Reporte[] = [];
  itemsFiltrados: Reporte[] = [];
  grupos: Record<string, Reporte[]> = {};

  resumen: ResumenEstados = { pendiente: 0, proceso: 0, resuelto: 0, cancelado: 0, total: 0 };

  paginator = {
    page: 1,
    perPage: 10,
    pages: 1,
    prev: false,
    next: false,
    total: 0,
  };

  private filtrosChange$ = new Subject<void>();
  private subs: Subscription[] = [];

  constructor(
    public DataService: DataService,
    public usuarioService: UsuariosService,
    public activedRoute: ActivatedRoute,
    public RolesService: RolesService,
    public PermisoServices: PermisosService,
    public ReclutamientoServices: ReclutamientoService,
    public MantenimientoServices: MantenimientoService,
    public ListInventarioServices: ListInventarioService,
    public ViaticosServices: ViaticosService,
    public PaqueteriaServices: PaqueteriaService,
    public VehicularServices: ServehicularService,
    public VisitasServices: VisitasService,
    public DiligenciasServices: DiligenciasService,
    public IlustracionesServices: IlustracionesService,
    public ComunicadosServices: ComunicadosService,
    public QuejasServices: QuejasService,
    public PoliticaServices: PoliticasService,
    public SalaServices: SalaService,
    public IncidenciasService: IncidenciasService,
  ) {}

  ngOnInit(): void {
    this.sideBar = this.DataService.sideBar;

    this.subs.push(
      this.filtrosChange$.pipe(debounceTime(250)).subscribe(() => {
        this.paginator.page = 1;
        this.aplicarFiltros(false);
      })
    );

    this.activedRoute.params.subscribe((resp: any) => {
      this.usuario_id = resp.id;

      // Cargar perfil y datasets
      this.showUsuario(() => {
        this.cargarSolicitudesUsuario(true);
        this.cargarReclutamientoUsuario(true);
        this.cargarSoporteUsuario(true);
        this.cargarInsumosUsuario(true);
        this.cargarGastosUsuario(true);
        this.cargarPaqueteriaUsuario(true);
        this.cargarVehicularUsuario(true);
        this.cargarVisitasUsuario(true);
        this.cargarSalaUsuario(true);
        this.cargarDiligenciasUsuario(true);
        this.cargarIlustracionesUsuario(true);
        this.cargarComunicadosUsuario(true);
        this.cargarQuejasUsuario(true);
        this.cargarPoliticasUsuario(true);

        // Incidencias del usuario
        this.cargarIncidenciasUsuario();
      });
    });

    this.usuarioService.listConfig().subscribe((resp: any) => {
      this.roles = resp.roles;
      this.empresas = resp.empresas;
      this.departamentos = new Set(resp.areas.map((item: any) => item.area));
    });
  }

  ngOnDestroy(): void { this.subs.forEach(s => s.unsubscribe()); }

  private queueFilter() { this.filtrosChange$.next(); }

  // PERFIL
  showUsuario(done?: () => void) {
    this.usuarioService.showUsuario(this.usuario_id).subscribe((resp: any = []) => {
      this.nombre = resp.usuario.name || '';
      this.ap_pa = resp.usuario.app_paterno || '';
      this.ap_ma = resp.usuario.app_materno || '';
      this.fecha_nacimiento = resp.usuario.fecha_nacimiento || '';
      this.genero = resp.usuario.sexo ?? 1;
      this.departamento = resp.usuario.departamento || '';
      this.estado_civil = resp.usuario.estado_civil || '';
      this.direccion = resp.usuario.direccion || '';
      this.puesto = resp.usuario.puesto || '';
      this.tipo_contratacion = resp.usuario.tipo_contratacion || '';
      this.email = resp.usuario.email || '';
      this.nombre_empresa = resp.usuario.nombre_empresa || '';
      this.id_empresa = resp.usuario.id_empresa || '';
      this.numero_cel = resp.usuario.telefono || '';
      this.rol = resp.usuario.rol || '';
      this.id_rol = resp.usuario.role?.id;

      this.fecha_ingreso = resp.usuario.fecha_ingreso ? new Date(resp.usuario.fecha_ingreso) : null;
      this.foto = resp.usuario.foto || '';

      const nombre = (resp.usuario.familiar?.nombre_familiar || '').split(' ').filter(Boolean);
      this.ap_ma_emergencia = nombre.splice(nombre.length - 1, 1);
      this.ap_pa_emergencia = nombre.splice(nombre.length - 1, 1);
      this.nombre_emergencia = nombre.join(' ');
      this.num_emergencia = resp.usuario.familiar?.telefono_familiar || '';
      this.parentesco = resp.usuario.familiar?.parentesco || '';

      this.RolesService.showRoles(this.id_rol).subscribe((r: any) => {
        this.permissions = r?.permision_pluck || [];
      });

      if (done) done();
    });
  }

  // Util común
  private normalizarReporte = (r: any): Reporte => {
    let fecha: Date | null = null;
    if (r?.fecha) {
      const f = new Date(r.fecha);
      fecha = isNaN(+f) ? null : f;
    }
    return {
      folio: r?.folio ?? r?.id ?? '',
      tipo: r?.tipo ?? 'General',
      asunto: r?.asunto ?? r?.titulo ?? '',
      descripcion: r?.descripcion ?? r?.detalle ?? '',
      estado: (r?.estado || '').toString().toLowerCase(),
      fecha
    };
  };

  // SOLICITUDES (PERMISOS)
  private estadoReporteDesdePermiso(permiso: any): 'pendiente' | 'proceso' | 'resuelto' | 'cancelado' {
    const historial = Array.isArray(permiso?.estado_reporte) ? permiso.estado_reporte : [];
    if (!historial.length) return 'pendiente';
    const ultimo = (historial[historial.length - 1]?.estado_reporte || '').toString().toLowerCase();
    if (ultimo === 'aprobado') return 'resuelto';
    if (ultimo === 'reportado') return 'cancelado';
    if (['rh','recursos humanos','director','contralor','informe','informado','proceso'].includes(ultimo)) return 'proceso';
    return 'pendiente';
  }
  private getPermisoUserId(p: any): string {
    const candidates = [p?.id_usuario, p?.usuario_id, p?.id_user, p?.user_id, p?.idUsuario, p?.IdUsuario, p?.usuario?.id, p?.id_empleado, p?.idempleado];
    const found = candidates.find(v => v !== undefined && v !== null && v !== '');
    return found !== undefined ? String(found).trim() : '';
  }
  private coincidePorIdentidad(p: any): boolean {
    const emailP = (p?.email || p?.correo || p?.correo_usuario || '').toString().toLowerCase().trim();
    const nombreP = (p?.nameuser || p?.nombre || p?.usuario || '').toString().toLowerCase().trim();
    const emailPerfil = (this.email || '').toLowerCase().trim();
    const nombrePerfil = (this.nombre || '').toLowerCase().trim();
    return (!!emailPerfil && emailP === emailPerfil) || (!!nombrePerfil && nombreP === nombrePerfil);
  }
  private adaptarPermisoAReporte = (p: any): Reporte => {
    const fechaStr = p?.created_at || p?.fecha || p?.fecha_inicial || null;
    const fecha = fechaStr ? new Date(fechaStr) : null;
    return {
      folio: p?.id_reportes_permiso ?? '',
      tipo: 'Solicitudes',
      asunto: p?.tipo_permiso || 'Solicitud',
      descripcion: p?.especificaciones || p?.motivo_permiso || '',
      estado: this.estadoReporteDesdePermiso(p),
      fecha
    };
  };
  private cargarSolicitudesUsuario(resetPagina = false) {
    if (!this.usuario_id) return;
    if (resetPagina) this.paginator.page = 1;
    this.ui.cargando = true;
    const perfilId = String(this.usuario_id);
    this.PermisoServices
      .listPermisoCommon(this.usuario_id)
      .pipe(finalize(() => (this.ui.cargando = false)))
      .subscribe({
        next: (resp: any) => {
          const arrCommon = (resp?.reporte?.data ?? resp?.reporte ?? []) as any[];
          const propiosCommon = arrCommon.filter((it: any) => this.getPermisoUserId(it) === perfilId);
          if (propiosCommon.length) {
            this.reportesSolicitudes = propiosCommon.map(this.adaptarPermisoAReporte);
            this.mergeTodos(false);
            return;
          }
          this.ui.cargando = true;
          this.PermisoServices.listPermiso?.()
            ?.pipe(finalize(() => (this.ui.cargando = false)))
            .subscribe({
              next: (r2: any) => {
                const arr2 = (r2?.reporte?.data ?? r2?.reporte ?? []) as any[];
                let base = arr2.filter((it: any) => this.getPermisoUserId(it) === perfilId);
                if (!base.length) base = arr2.filter((it: any) => this.coincidePorIdentidad(it));
                this.reportesSolicitudes = base.map(this.adaptarPermisoAReporte);
                this.mergeTodos(false);
              },
              error: () => { this.reportesSolicitudes = []; this.mergeTodos(false); }
            });
        },
        error: () => { this.reportesSolicitudes = []; this.mergeTodos(false); }
      });
  }

  // RECLUTAMIENTO
  private estadoDesdeReclutamiento(rec: any): 'pendiente' | 'proceso' | 'resuelto' | 'cancelado' {
    const historial = Array.isArray(rec?.estado_reporte) ? rec.estado_reporte : [];
    if (!historial.length) return 'pendiente';
    const last = historial.filter((i: any) => !i?.subproceso).slice(-1)[0] || historial.slice(-1)[0];
    const estado = (last?.estado_reporte || last || '').toString().toLowerCase();
    if (estado === 'aprobado') return 'resuelto';
    if (estado === 'reportado') return 'cancelado';
    if (['recursos humanos','rh','contralor','informe','informado','proceso'].includes(estado)) return 'proceso';
    return 'pendiente';
  }
  private getReclutamientoUserId(p: any): string {
    const candidates = [ p?.id_usuario, p?.usuario_id, p?.user_id, p?.id_user, p?.usuario?.id ];
    const found = candidates.find(v => v !== undefined && v !== null && v !== '');
    return found !== undefined ? String(found).trim() : '';
  }
  private coincidePorIdentidadReclu(p: any): boolean {
    const emailP = (p?.email || '').toString().toLowerCase().trim();
    const nombreP = (p?.nameuser || p?.usuario || '').toString().toLowerCase().trim();
    const emailPerfil = (this.email || '').toLowerCase().trim();
    const nombrePerfil = (this.nombre || '').toLowerCase().trim();
    return (!!emailPerfil && emailP === emailPerfil) || (!!nombrePerfil && nombreP === nombrePerfil);
  }
  private adaptarReclutamientoAReporte = (p: any): Reporte => {
    const fechaStr = p?.created_at || p?.fecha_inicial || p?.fecha || null;
    const fecha = fechaStr ? new Date(fechaStr) : null;
    return {
      folio: p?.id_reporte_reclutamiento ?? p?.id ?? '',
      tipo: 'Reclutamiento',
      asunto: p?.nombre_puesto || 'Vacante',
      descripcion: p?.descripcion || p?.especificaciones || '',
      estado: this.estadoDesdeReclutamiento(p),
      fecha
    };
  };
  private cargarReclutamientoUsuario(_resetPagina = false) {
    if (!this.usuario_id) return;
    const perfilId = String(this.usuario_id);
    this.ui.cargando = true;
    this.ReclutamientoServices
      .listReclutamientoCommon(this.usuario_id)
      .pipe(finalize(() => (this.ui.cargando = false)))
      .subscribe({
        next: (resp: any) => {
          const common = (resp?.reclutamiento?.data ?? resp?.reclutamiento ?? []) as any[];
          let propios = common.filter((it: any) => this.getReclutamientoUserId(it) === perfilId);
          if (!propios.length && common.length) propios = common.filter((it: any) => this.coincidePorIdentidadReclu(it));
          if (propios.length) {
            this.reportesReclutamiento = propios.map(this.adaptarReclutamientoAReporte);
            this.mergeTodos(false);
            return;
          }
          this.ui.cargando = true;
          this.ReclutamientoServices.listReclutamiento()
            .pipe(finalize(() => (this.ui.cargando = false)))
            .subscribe({
              next: (r2: any) => {
                const arr2 = (r2?.reclutamiento?.data ?? r2?.reclutamiento ?? []) as any[];
                let base = arr2.filter((it: any) => this.getReclutamientoUserId(it) === perfilId);
                if (!base.length) base = arr2.filter((it: any) => this.coincidePorIdentidadReclu(it));
                this.reportesReclutamiento = base.map(this.adaptarReclutamientoAReporte);
                this.mergeTodos(false);
              },
              error: () => { this.reportesReclutamiento = []; this.mergeTodos(false); }
            });
        },
        error: () => { this.reportesReclutamiento = []; this.mergeTodos(false); }
      });
  }

  // SOPORTE TÉCNICO
  private estadoDesdeSoporte(t: any): 'pendiente' | 'proceso' | 'resuelto' | 'cancelado' {
    const historial = Array.isArray(t?.estado_reporte) ? t.estado_reporte : [];
    const raw = historial.length
      ? (historial[historial.length - 1]?.estado_reporte ?? '')
      : (t?.estado ?? t?.tipo_estado ?? '');
    const e = (raw || '').toString().toLowerCase();
    if (!e) return 'pendiente';
    if (['procesando','2','proceso','informe','informado'].includes(e)) return 'proceso';
    if (['finalizado','completado','3','resuelto'].includes(e)) return 'resuelto';
    if (['reportado','complicación','complicacion','4','cancelado'].includes(e)) return 'cancelado';
    return 'pendiente';
  }
  private getSoporteUserId(p: any): string {
    const candidates = [ p?.id_usuario, p?.id_user, p?.usuario?.id ];
    const found = candidates.find(v => v !== undefined && v !== null && v !== '');
    return found !== undefined ? String(found).trim() : '';
  }
  private coincidePorIdentidadSoporte(p: any): boolean {
    const emailP = (p?.email || '').toString().toLowerCase().trim();
    const nombreP = (p?.nameuser || p?.usuario || '').toString().toLowerCase().trim();
    const emailPerfil = (this.email || '').toLowerCase().trim();
    const nombrePerfil = (this.nombre || '').toLowerCase().trim();
    return (!!emailPerfil && emailP === emailPerfil) || (!!nombrePerfil && nombreP === nombrePerfil);
  }
  private adaptarSoporteAReporte = (p: any): Reporte => {
    const fechaStr = p?.fecha_inicial || p?.created_at || p?.fecha || null;
    const fecha = fechaStr ? new Date(fechaStr) : null;
    return {
      folio: p?.id_reporte_sistemas ?? p?.id ?? '',
      tipo: 'Soporte técnico',
      asunto: p?.motivo_sistemas || p?.titulo || 'Soporte',
      descripcion: p?.observaciones || p?.descripcion || '',
      estado: this.estadoDesdeSoporte(p),
      fecha
    };
  };
  private cargarSoporteUsuario(resetPagina = false) {
    if (!this.usuario_id) return;
    if (resetPagina) this.paginator.page = 1;
    this.ui.cargando = true;
    const perfilId = String(this.usuario_id);
    this.MantenimientoServices
      .listMantenimientoCommon(this.usuario_id)
      .pipe(finalize(() => (this.ui.cargando = false)))
      .subscribe({
        next: (resp: any) => {
          const common = (resp?.tikets?.data ?? resp?.tikets ?? []) as any[];
          let propios = common.filter((it: any) => this.getSoporteUserId(it) === perfilId);
          if (!propios.length && common.length) propios = common.filter((it: any) => this.coincidePorIdentidadSoporte(it));
          if (propios.length) {
            this.reportesSoporte = propios.map(this.adaptarSoporteAReporte);
            this.mergeTodos(false);
            return;
          }
          this.ui.cargando = true;
          this.MantenimientoServices.listMantenimiento()
            .pipe(finalize(() => (this.ui.cargando = false)))
            .subscribe({
              next: (r2: any) => {
                const arr2 = (r2?.tikets?.data ?? r2?.tikets ?? []) as any[];
                let base = arr2.filter((it: any) => this.getSoporteUserId(it) === perfilId);
                if (!base.length) base = arr2.filter((it: any) => this.coincidePorIdentidadSoporte(it));
                this.reportesSoporte = base.map(this.adaptarSoporteAReporte);
                this.mergeTodos(false);
              },
              error: () => { this.reportesSoporte = []; this.mergeTodos(false); }
            });
        },
        error: () => { this.reportesSoporte = []; this.mergeTodos(false); }
      });
  }

  // PAPELERÍA / INSUMOS
  private estadoDesdeInsumos(reg: any): 'pendiente' | 'proceso' | 'resuelto' | 'cancelado' {
    const historial = Array.isArray(reg?.estado_reporte) ? reg.estado_reporte : [];
    if (!historial.length) return 'pendiente';
    const last = (historial[historial.length - 1]?.estado_reporte || '').toString().toLowerCase();
    if (['procesando','informe','informado','proceso'].includes(last)) return 'proceso';
    if (['finalizado','resuelto','completado'].includes(last)) return 'resuelto';
    if (['reportado','cancelado','complicación','complicacion'].includes(last)) return 'cancelado';
    return 'pendiente';
  }
  private getInsumoUserId(p: any): string {
    const candidates = [ p?.id_usuario, p?.id_user, p?.usuario?.id ];
    const found = candidates.find(v => v !== undefined && v !== null && v !== '');
    return found !== undefined ? String(found).trim() : '';
  }
  private coincidePorIdentidadInsumos(p: any): boolean {
    const emailP = (p?.email || '').toString().toLowerCase().trim();
    const nombreP = (p?.username || p?.nameuser || p?.usuario || '').toString().toLowerCase().trim();
    const emailPerfil = (this.email || '').toLowerCase().trim();
    const nombrePerfil = (this.nombre || '').toLowerCase().trim();
    return (!!emailPerfil && emailP === emailPerfil) || (!!nombrePerfil && nombreP === nombrePerfil);
  }
  private adaptarInsumoAReporte = (r: any): Reporte => {
    const fechaStr = r?.fecha_inicial || r?.fecha_final || r?.fecha || null;
    const fecha = fechaStr ? new Date(fechaStr) : null;
    return {
      folio: r?.id_inventario ?? r?.id_reporte_resguardo ?? r?.id ?? '',
      tipo: 'Papelería/Insumos',
      asunto: r?.nombre_insumo || r?.insumo || 'Insumo',
      descripcion: r?.descripcion || r?.Observaciones || '',
      estado: this.estadoDesdeInsumos(r),
      fecha
    };
  };
  private cargarInsumosUsuario(resetPagina = false) {
    if (!this.usuario_id) return;
    if (resetPagina) this.paginator.page = 1;
    this.ui.cargando = true;
    this.ListInventarioServices.listInsumo()
      .pipe(finalize(() => (this.ui.cargando = false)))
      .subscribe({
        next: (resp: any) => {
          const base = (resp?.insumos?.data ?? resp?.inventario?.data ?? resp?.data ?? []) as any[];
          let propios = base.filter((it: any) => this.getInsumoUserId(it) === String(this.usuario_id));
          if (!propios.length && base.length) {
            propios = base.filter((it: any) => this.coincidePorIdentidadInsumos(it));
          }
          this.reportesInsumos = propios.map(this.adaptarInsumoAReporte);
          this.mergeTodos(false);
        },
        error: () => { this.reportesInsumos = []; this.mergeTodos(false); }
      });
  }

  // GASTOS
  private readonly TIPO_GASTO_MAP: Record<string, string> = { '1': 'Ordinario', '2': 'Extraordinario' };
  private tipoGastoLabel(v: any): string { const k = String(v ?? ''); return this.TIPO_GASTO_MAP[k] ?? k; }
  private estadoDesdeGastos(g: any): 'pendiente' | 'proceso' | 'resuelto' | 'cancelado' {
    const historial = Array.isArray(g?.estado_reporte) ? g.estado_reporte : [];
    const raw = historial.length ? (historial[historial.length - 1]?.estado_reporte ?? '') : (g?.status_report ?? g?.estado ?? g?.tipo_estado ?? '');
    const e = (raw || '').toString().toLowerCase();
    if (!e) return 'pendiente';
    if (['procesando','informe','informado','proceso','2'].includes(e)) return 'proceso';
    if (['finalizado','completado','resuelto','3'].includes(e)) return 'resuelto';
    if (['reportado','complicación','complicacion','cancelado','4'].includes(e)) return 'cancelado';
    return 'pendiente';
  }
  private getGastoUserId(p: any): string {
    const candidates = [ p?.id_usuario, p?.id_user, p?.usuario?.id, p?.rolreporte?.id_usuario, p?.rolreporte?.users?.id ];
    const found = candidates.find(v => v !== undefined && v !== null && v !== '');
    return found !== undefined ? String(found).trim() : '';
  }
  private coincidePorIdentidadGasto(p: any): boolean {
    const emailP = (p?.email || '').toString().toLowerCase().trim();
    const nombreP = (p?.nameuser || p?.usuario || '').toString().toLowerCase().trim();
    const emailPerfil = (this.email || '').toLowerCase().trim();
    const nombrePerfil = (this.nombre || '').toLowerCase().trim();
    return (!!emailPerfil && emailP === emailPerfil) || (!!nombrePerfil && nombreP === nombrePerfil);
  }
  private adaptarGastoAReporte = (g: any): Reporte => {
    const fechaStr = g?.fecha_inicial || g?.created_at || g?.fecha || null;
    const fecha = fechaStr ? new Date(fechaStr) : null;
    const tipo = this.tipoGastoLabel(g?.tipo_gasto);
    const importe = (g?.importe_solicitado != null) ? ` - $${g.importe_solicitado}` : '';
    return {
      folio: g?.id_reportes_gasto ?? g?.id ?? '',
      tipo: 'Gastos',
      asunto: `${tipo || 'Gasto'}${importe}`,
      descripcion: g?.observaciones || '',
      estado: this.estadoDesdeGastos(g),
      fecha
    };
  };
  private cargarGastosUsuario(resetPagina = false) {
    if (!this.usuario_id) return;
    if (resetPagina) this.paginator.page = 1;
    this.ui.cargando = true;
    const perfilId = String(this.usuario_id);
    this.ViaticosServices.listViaticoCommon(perfilId)
      .pipe(finalize(() => (this.ui.cargando = false)))
      .subscribe({
        next: (resp: any) => {
          const common = (resp?.gastos?.data ?? resp?.reporte?.data ?? resp?.data ?? []) as any[];
          let propios = common.filter((it: any) => this.getGastoUserId(it) === perfilId);
          if (!propios.length && common.length) propios = common.filter((it: any) => this.coincidePorIdentidadGasto(it));
          if (propios.length) {
            this.reportesGastos = propios.map(this.adaptarGastoAReporte);
            this.mergeTodos(false);
            return;
          }
          this.ui.cargando = true;
          this.ViaticosServices.listViatico()
            .pipe(finalize(() => (this.ui.cargando = false)))
            .subscribe({
              next: (all: any) => {
                const arr2 = (all?.gastos?.data ?? all?.reporte?.data ?? all?.data ?? []) as any[];
                let base = arr2.filter((it: any) => this.getGastoUserId(it) === perfilId);
                if (!base.length) base = arr2.filter((it: any) => this.coincidePorIdentidadGasto(it));
                this.reportesGastos = base.map(this.adaptarGastoAReporte);
                this.mergeTodos(false);
              },
              error: () => { this.reportesGastos = []; this.mergeTodos(false); }
            });
        },
        error: () => {
          this.ViaticosServices.listViatico()
            .pipe(finalize(() => (this.ui.cargando = false)))
            .subscribe({
              next: (all: any) => {
                const arr2 = (all?.gastos?.data ?? all?.reporte?.data ?? all?.data ?? []) as any[];
                let base = arr2.filter((it: any) => this.getGastoUserId(it) === perfilId);
                if (!base.length) base = arr2.filter((it: any) => this.coincidePorIdentidadGasto(it));
                this.reportesGastos = base.map(this.adaptarGastoAReporte);
                this.mergeTodos(false);
              },
              error: () => { this.reportesGastos = []; this.mergeTodos(false); }
            });
        }
      });
  }

  // PAQUETERÍA
  private readonly TIPO_PAQUETERIA_MAP: Record<string, string> = { '1': 'En Oficina', '2': 'En la Aduana' };
  private tipoPaqueteriaLabel(v: any): string { const k = String(v ?? ''); return this.TIPO_PAQUETERIA_MAP[k] ?? k; }
  private estadoDesdePaqueteria(pq: any): 'pendiente' | 'proceso' | 'resuelto' | 'cancelado' {
    const historial = Array.isArray(pq?.estado_reporte) ? pq.estado_reporte : [];
    const raw = historial.length ? (historial[historial.length - 1]?.estado_reporte ?? '') : (pq?.status_report ?? pq?.estado ?? pq?.tipo_estado ?? '');
    const e = (raw || '').toString().toLowerCase();
    if (!e) return 'pendiente';
    if (['procesando','informe','informado','proceso','2'].includes(e)) return 'proceso';
    if (['finalizado','completado','resuelto','3'].includes(e)) return 'resuelto';
    if (['reportado','complicación','complicacion','cancelado','4'].includes(e)) return 'cancelado';
    return 'pendiente';
  }
  private getPaqueteriaUserId(p: any): string {
    const candidates = [ p?.id_usuario, p?.id_user, p?.usuario?.id, p?.rolreporte?.id_usuario, p?.rolreporte?.users?.id ];
    const found = candidates.find(v => v !== undefined && v !== null && v !== '');
    return found !== undefined ? String(found).trim() : '';
  }
  private coincidePorIdentidadPaqueteria(p: any): boolean {
    const emailP = (p?.email || '').toString().toLowerCase().trim();
    const nombreP = (p?.nameuser || p?.usuario || '').toString().toLowerCase().trim();
    const emailPerfil = (this.email || '').toLowerCase().trim();
    const nombrePerfil = (this.nombre || '').toLowerCase().trim();
    return (!!emailPerfil && emailP === emailPerfil) || (!!nombrePerfil && nombreP === nombrePerfil);
  }
  private adaptarPaqueteriaAReporte = (r: any): Reporte => {
    const fechaStr = r?.created_at || r?.fecha_inicial || r?.fecha || null;
    const fecha = fechaStr ? new Date(fechaStr) : null;
    const modo  = this.tipoPaqueteriaLabel(r?.tipo_paqueteria);
    const titular = r?.nombre_destinatario || 'Paquete';
    const detalle = r?.direccion_entrega || r?.observaciones || '';
    const folio = r?.id_rol_reporte ?? r?.id ?? '';
    return { folio, tipo: 'Paquetería', asunto: `${titular}${modo ? ' (Modo: ' + modo + ')' : ''}`, descripcion: detalle, estado: this.estadoDesdePaqueteria(r), fecha };
  };
  private cargarPaqueteriaUsuario(resetPagina = false) {
    if (!this.usuario_id) return;
    if (resetPagina) this.paginator.page = 1;
    this.ui.cargando = true;
    const perfilId = String(this.usuario_id);
    this.PaqueteriaServices.listPaqueteriaCommon(perfilId)
      .pipe(finalize(() => (this.ui.cargando = false)))
      .subscribe({
        next: (resp: any) => {
          const common = (resp?.reporte?.data ?? resp?.data ?? []) as any[];
          let propios = common.filter((it: any) => this.getPaqueteriaUserId(it) === perfilId);
          if (!propios.length && common.length) propios = common.filter((it: any) => this.coincidePorIdentidadPaqueteria(it));
          if (propios.length) { this.reportesPaqueteria = propios.map(this.adaptarPaqueteriaAReporte); this.mergeTodos(false); return; }
          this.ui.cargando = true;
          this.PaqueteriaServices.listPaqueteria()
            .pipe(finalize(() => (this.ui.cargando = false)))
            .subscribe({
              next: (all: any) => {
                const arr2 = (all?.reporte?.data ?? all?.data ?? []) as any[];
                let base = arr2.filter((it: any) => this.getPaqueteriaUserId(it) === perfilId);
                if (!base.length) base = arr2.filter((it: any) => this.coincidePorIdentidadPaqueteria(it));
                this.reportesPaqueteria = base.map(this.adaptarPaqueteriaAReporte);
                this.mergeTodos(false);
              },
              error: () => { this.reportesPaqueteria = []; this.mergeTodos(false); }
            });
        },
        error: () => {
          this.PaqueteriaServices.listPaqueteria()
            .pipe(finalize(() => (this.ui.cargando = false)))
            .subscribe({
              next: (all: any) => {
                const arr2 = (all?.reporte?.data ?? all?.data ?? []) as any[];
                let base = arr2.filter((it: any) => this.getPaqueteriaUserId(it) === perfilId);
                if (!base.length) base = arr2.filter((it: any) => this.coincidePorIdentidadPaqueteria(it));
                this.reportesPaqueteria = base.map(this.adaptarPaqueteriaAReporte);
                this.mergeTodos(false);
              },
              error: () => { this.reportesPaqueteria = []; this.mergeTodos(false); }
            });
        }
      });
  }

  // SERVICIO VEHICULAR
  private estadoDesdeVehicular(v: any): 'pendiente' | 'proceso' | 'resuelto' | 'cancelado' {
    const servicios = Array.isArray(v?.servicios) ? v.servicios : [];
    const raw = servicios.length ? (servicios[servicios.length - 1]?.estado_servicio ?? '') : (v?.status ?? v?.estado ?? '');
    const e = (raw || '').toString().toLowerCase();
    if (!e) return 'pendiente';
    if (['pendiente','procesando','proceso','en proceso'].includes(e)) return 'proceso';
    if (['finalizado','completado','resuelto','cerrado'].includes(e)) return 'resuelto';
    if (['cancelado','reportado','complicación','complicacion'].includes(e)) return 'cancelado';
    return 'pendiente';
  }
  private getVehicularUserId(p: any): string {
    const candidates = [ p?.id_usuario, p?.usuario_id, p?.user_id, p?.id_user, p?.usuario?.id ];
    const found = candidates.find(v => v !== undefined && v !== null && v !== '');
    return found !== undefined ? String(found).trim() : '';
  }
  private coincidePorIdentidadVehicular(p: any): boolean {
    const emailP = (p?.email || '').toString().toLowerCase().trim();
    const nombreP = (p?.nameuser || p?.usuario || '').toString().toLowerCase().trim();
    const emailPerfil = (this.email || '').toLowerCase().trim();
    const nombrePerfil = (this.nombre || '').toLowerCase().trim();
    return (!!emailPerfil && emailP === emailPerfil) || (!!nombrePerfil && nombreP === nombrePerfil);
  }
  private adaptarVehicularAReporte = (r: any): Reporte => {
    const fechaStr = r?.created_at || r?.fecha || r?.fecha_inicial || null;
    const fecha = fechaStr ? new Date(fechaStr) : null;
    const titulo = `${r?.marca ?? ''} ${r?.modelo ?? ''} ${r?.anio ?? ''}`.trim();
    const km = (r?.kilometraje_total != null) ? ` | Km: ${r.kilometraje_total}` : '';
    return {
      folio: r?.id_registros_vehicular ?? r?.id ?? '',
      tipo: 'Servicio vehicular',
      asunto: titulo || 'Vehículo',
      descripcion: `${r?.tipo_motor ? 'Motor: ' + r.tipo_motor + ' ' : ''}${r?.rendimiento ? 'Rend: ' + r.rendimiento + ' ' : ''}${km}`.trim(),
      estado: this.estadoDesdeVehicular(r),
      fecha
    };
  };
  private cargarVehicularUsuario(resetPagina = false) {
    if (!this.usuario_id) return;
    if (resetPagina) this.paginator.page = 1;
    this.ui.cargando = true;
    const perfilId = String(this.usuario_id);
    this.VehicularServices.listVehicular()
      .pipe(finalize(() => (this.ui.cargando = false)))
      .subscribe({
        next: (resp: any) => {
          const arr = (resp?.vehiculos?.data ?? resp?.vehiculos ?? resp?.data ?? []) as any[];
          let propios = arr.filter((it: any) => this.getVehicularUserId(it) === perfilId);
          if (!propios.length && arr.length) propios = arr.filter((it: any) => this.coincidePorIdentidadVehicular(it));
          this.reportesVehicular = propios.map(this.adaptarVehicularAReporte);
          this.mergeTodos(false);
        },
        error: () => { this.reportesVehicular = []; this.mergeTodos(false); }
      });
  }

  // VISITAS
  private estadoDesdeVisita(v: any): 'pendiente' | 'proceso' | 'resuelto' | 'cancelado' {
    const historial = Array.isArray(v?.estado_reporte) ? v.estado_reporte : [];
    const raw = historial.length
      ? (historial[historial.length - 1]?.estado_reporte ?? '')
      : (v?.estado ?? v?.tipo_estado ?? v?.status ?? '');
    const e = (raw || '').toString().toLowerCase();
    if (!e) return 'pendiente';
    if (['procesando','informe','informado','proceso','2'].includes(e)) return 'proceso';
    if (['finalizado','completado','resuelto','3'].includes(e)) return 'resuelto';
    if (['reportado','complicación','complicacion','cancelado','4'].includes(e)) return 'cancelado';
    return 'pendiente';
  }
  private getVisitaUserId(p: any): string {
    const candidates = [ p?.id_usuario, p?.usuario_id, p?.id_user, p?.user_id, p?.usuario?.id ];
    const found = candidates.find(v => v !== undefined && v !== null && v !== '');
    return found !== undefined ? String(found).trim() : '';
  }
  private coincidePorIdentidadVisita(p: any): boolean {
    const emailP = (p?.email || '').toString().toLowerCase().trim();
    const nombreP = (p?.nameuser || p?.usuario || '').toString().toLowerCase().trim();
    const emailPerfil = (this.email || '').toLowerCase().trim();
    const nombrePerfil = (this.nombre || '').toLowerCase().trim();
    return (!!emailPerfil && emailP === emailPerfil) || (!!nombrePerfil && nombreP === nombrePerfil);
  }
  private adaptarVisitaAReporte = (v: any): Reporte => {
    const fechaStr = v?.fecha_visita || v?.created_at || v?.fecha || null;
    const fecha = fechaStr ? new Date(fechaStr) : null;
    const titulo = v?.nombre_visita || 'Visita';
    const detalle = [
      v?.motivo_visita ? `Motivo: ${v.motivo_visita}` : '',
      v?.estacionamiento_visita ? `Estac.: ${v.estacionamiento_visita}` : '',
      v?.proveedor ? `Proveedor: ${v.proveedor}` : (v?.proovedor ? `Proveedor: ${v.proovedor}` : '')
    ].filter(Boolean).join(' | ');
    return {
      folio: v?.id_reporte_visita ?? v?.id ?? '',
      tipo: 'Visitas',
      asunto: titulo,
      descripcion: detalle,
      estado: this.estadoDesdeVisita(v),
      fecha
    };
  };
  private cargarVisitasUsuario(resetPagina = false) {
    if (!this.usuario_id) return;
    if (resetPagina) this.paginator.page = 1;
    this.ui.cargando = true;
    const perfilId = String(this.usuario_id);

    this.VisitasServices.listVisitaCommon(perfilId)
      .pipe(finalize(() => (this.ui.cargando = false)))
      .subscribe({
        next: (resp: any) => {
          const common = (resp?.visitas?.data ?? resp?.visitas ?? resp?.data ?? []) as any[];
          let propios = common.filter((it: any) => this.getVisitaUserId(it) === perfilId);
          if (!propios.length && common.length) propios = common.filter((it: any) => this.coincidePorIdentidadVisita(it));

          if (propios.length) {
            this.reportesVisitas = propios.map(this.adaptarVisitaAReporte);
            this.mergeTodos(false);
            return;
          }

          this.ui.cargando = true;
          this.VisitasServices.listVisita()
            .pipe(finalize(() => (this.ui.cargando = false)))
            .subscribe({
              next: (all: any) => {
                const arr2 = (all?.visitas?.data ?? all?.visitas ?? all?.data ?? []) as any[];
                let base = arr2.filter((it: any) => this.getVisitaUserId(it) === perfilId);
                if (!base.length && arr2.length) base = arr2.filter((it: any) => this.coincidePorIdentidadVisita(it));
                this.reportesVisitas = base.map(this.adaptarVisitaAReporte);
                this.mergeTodos(false);
              },
              error: () => { this.reportesVisitas = []; this.mergeTodos(false); }
            });
        },
        error: () => {
          this.VisitasServices.listVisita()
            .pipe(finalize(() => (this.ui.cargando = false)))
            .subscribe({
              next: (all: any) => {
                const arr2 = (all?.visitas?.data ?? all?.visitas ?? all?.data ?? []) as any[];
                let base = arr2.filter((it: any) => this.getVisitaUserId(it) === perfilId);
                if (!base.length && arr2.length) base = arr2.filter((it: any) => this.coincidePorIdentidadVisita(it));
                this.reportesVisitas = base.map(this.adaptarVisitaAReporte);
                this.mergeTodos(false);
              },
              error: () => { this.reportesVisitas = []; this.mergeTodos(false); }
            });
        }
      });
  }

  // SALA DE JUNTAS
  private estadoDesdeSala(s: any): 'pendiente' | 'proceso' | 'resuelto' | 'cancelado' {
    const historial = Array.isArray(s?.estado_reporte) ? s.estado_reporte : [];
    if (!historial.length) return 'pendiente';
    const last = (historial[historial.length - 1]?.estado_reporte || '').toString();
    const e = last.toLowerCase();
    if (e === 'finalizado') return 'resuelto';
    if (e === 'reportado')  return 'cancelado';
    if (['procesando','informe','informado','proceso'].includes(e)) return 'proceso';
    return 'pendiente';
  }
  private getSalaUserId(p: any): string {
    const candidates = [
      p?.id_usuario, p?.usuario_id, p?.user_id, p?.id_user, p?.usuario?.id,
      p?.rolreporte?.id_usuario, p?.rolreporte?.users?.id, p?.id_user_responsable
    ];
    const found = candidates.find(v => v !== undefined && v !== null && v !== '');
    return found !== undefined ? String(found).trim() : '';
  }
  private coincidePorIdentidadSala(p: any): boolean {
    const emailP = (p?.email || p?.rolreporte?.users?.email || '').toString().toLowerCase().trim();
    const nombreP = (p?.nameuser || p?.usuario || '').toString().toLowerCase().trim();
    const emailPerfil = (this.email || '').toLowerCase().trim();
    const nombrePerfil = (this.nombre || '').toLowerCase().trim();
    return (!!emailPerfil && emailP === emailPerfil) || (!!nombrePerfil && nombreP === nombrePerfil);
  }
  private salaLabel(v: any): string {
    const k = String(v ?? '');
    if (k === '1') return 'Sala cristal';
    if (k === '2') return 'Sala normal';
    if (k === '3') return 'Sala roof';
    return 'Sala';
  }
  private adaptarSalaAReporte = (s: any): Reporte => {
    const fechaStr = s?.fecha_inicial || s?.created_at || s?.fecha || null;
    const fecha = fechaStr ? new Date(fechaStr) : null;
    const sala = this.salaLabel(s?.tipo_sala);
    const detalle = [
      sala,
      s?.reunion_virtual ? `Virtual: ${s.reunion_virtual}` : '',
      s?.liga_videoconferencia ? 'Liga disponible' : ''
    ].filter(Boolean).join(' · ');
    return {
      folio: s?.id_reporte_sala ?? s?.id ?? '',
      tipo: 'Sala de juntas',
      asunto: s?.motivo_sala || 'Reservación de sala',
      descripcion: detalle,
      estado: this.estadoDesdeSala(s),
      fecha
    };
  };
  private cargarSalaUsuario(resetPagina = false) {
    if (!this.usuario_id) return;
    if (resetPagina) this.paginator.page = 1;

    const perfilId = String(this.usuario_id);
    this.ui.cargando = true;

    //  por usuario si existe en el servicio
    const tryCommon$ = (this.SalaServices as any).listcitasbyid
      ? (this.SalaServices as any).listcitasbyid(perfilId)
      : null;

    const handleAll = () => {
      this.ui.cargando = true;
      this.SalaServices.listSala?.()
        ?.pipe(finalize(() => (this.ui.cargando = false)))
        .subscribe({
          next: (resp: any) => {
            const arr = (resp?.sala?.data ?? resp?.sala ?? resp?.data ?? []) as any[];
            let propios = arr.filter((it: any) => this.getSalaUserId(it) === perfilId);
            if (!propios.length && arr.length) propios = arr.filter((it: any) => this.coincidePorIdentidadSala(it));
            this.reportesSala = propios.map(this.adaptarSalaAReporte);
            this.mergeTodos(false);
          },
          error: () => { this.reportesSala = []; this.mergeTodos(false); }
        });
    };

    if (tryCommon$?.subscribe) {
      tryCommon$
        .pipe(finalize(() => (this.ui.cargando = false)))
        .subscribe({
          next: (resp: any) => {
            const arr = (resp?.data ?? resp?.sala?.data ?? resp?.sala ?? []) as any[];
            let propios = arr;
            // Si la respuesta ya es "por usuario", solo normalizamos
            if (!arr.length || this.getSalaUserId(arr[0]) !== perfilId) {
              propios = arr.filter((it: any) => this.getSalaUserId(it) === perfilId);
            }
            if (!propios.length && arr.length) propios = arr.filter((it: any) => this.coincidePorIdentidadSala(it));
            this.reportesSala = propios.map(this.adaptarSalaAReporte);
            this.mergeTodos(false);
          },
          error: handleAll
        });
    } else {
      handleAll();
    }
  }

  //  DILIGENCIAS
  private estadoDesdeDiligencia(d: any): 'pendiente' | 'proceso' | 'resuelto' | 'cancelado' {
    const historial = Array.isArray(d?.estado_reporte) ? d.estado_reporte : [];
    if (!historial.length) return 'pendiente';
    const lastMain = historial.filter((i: any) => !i?.subproceso).slice(-1)[0] || historial.slice(-1)[0];
    const e = (lastMain?.estado_reporte || '').toString().toLowerCase();
    if (['aprobado'].includes(e)) return 'resuelto';
    if (['reportado'].includes(e)) return 'cancelado';
    if (['director','finanzas','procesando','informe','informado','contralor'].includes(e)) return 'proceso';
    return 'pendiente';
  }
  private getDiligenciaUserId(p: any): string {
    const candidates = [ p?.id_user, p?.id_usuario, p?.usuario_id, p?.user_id, p?.usuario?.id ];
    const found = candidates.find(v => v !== undefined && v !== null && v !== '');
    return found !== undefined ? String(found).trim() : '';
  }
  private coincidePorIdentidadDiligencia(p: any): boolean {
    const emailP = (p?.rolreporte?.users?.email || p?.email || '').toString().toLowerCase().trim();
    const nombreP = (p?.nameuser || p?.usuario || '').toString().toLowerCase().trim();
    const emailPerfil = (this.email || '').toLowerCase().trim();
    const nombrePerfil = (this.nombre || '').toLowerCase().trim();
    return (!!emailPerfil && emailP === emailPerfil) || (!!nombrePerfil && nombreP === nombrePerfil);
  }
  private adaptarDiligenciaAReporte = (d: any): Reporte => {
    const fechaStr = d?.created_at || d?.fecha_inicial || d?.fecha || null;
    const fecha = fechaStr ? new Date(fechaStr) : null;
    const asunto = d?.tipo_diligencia || 'Diligencia';
    const gastos = [
      d?.gasto_gasolina != null ? `Gasolina: $${d.gasto_gasolina}` : '',
      d?.gasto_comida   != null ? `Comida: $${d.gasto_comida}`     : '',
      d?.gasto_hospedaje!= null ? `Hospedaje: $${d.gasto_hospedaje}`: ''
    ].filter(Boolean).join(' | ');
    const desc = [ d?.motivo_diligencia || '', gastos ].filter(Boolean).join(' · ');
    return {
      folio: d?.id_reporte_diligencia ?? d?.id ?? '',
      tipo: 'Diligencia',
      asunto,
      descripcion: desc,
      estado: this.estadoDesdeDiligencia(d),
      fecha
    };
  };
  private cargarDiligenciasUsuario(resetPagina = false) {
    if (!this.usuario_id) return;
    if (resetPagina) this.paginator.page = 1;
    this.ui.cargando = true;
    const perfilId = String(this.usuario_id);

    this.DiligenciasServices.listDiligenciaCommon(perfilId)
      .pipe(finalize(() => (this.ui.cargando = false)))
      .subscribe({
        next: (resp: any) => {
          const common = (resp?.reporte?.data ?? resp?.reporte ?? resp?.data ?? []) as any[];
          let propios = common.filter((it: any) => this.getDiligenciaUserId(it) === perfilId);
          if (!propios.length && common.length) propios = common.filter((it: any) => this.coincidePorIdentidadDiligencia(it));

          if (propios.length) {
            this.reportesDiligencias = propios.map(this.adaptarDiligenciaAReporte);
            this.mergeTodos(false);
            return;
          }

          this.ui.cargando = true;
          this.DiligenciasServices.listDiligencia()
            .pipe(finalize(() => (this.ui.cargando = false)))
            .subscribe({
              next: (all: any) => {
                const arr2 = (all?.reporte?.data ?? all?.reporte ?? all?.data ?? []) as any[];
                let base = arr2.filter((it: any) => this.getDiligenciaUserId(it) === perfilId);
                if (!base.length && arr2.length) base = arr2.filter((it: any) => this.coincidePorIdentidadDiligencia(it));
                this.reportesDiligencias = base.map(this.adaptarDiligenciaAReporte);
                this.mergeTodos(false);
              },
              error: () => { this.reportesDiligencias = []; this.mergeTodos(false); }
            });
        },
        error: () => {
          this.DiligenciasServices.listDiligencia()
            .pipe(finalize(() => (this.ui.cargando = false)))
            .subscribe({
              next: (all: any) => {
                const arr2 = (all?.reporte?.data ?? all?.reporte ?? all?.data ?? []) as any[];
                let base = arr2.filter((it: any) => this.getDiligenciaUserId(it) === perfilId);
                if (!base.length && arr2.length) base = arr2.filter((it: any) => this.coincidePorIdentidadDiligencia(it));
                this.reportesDiligencias = base.map(this.adaptarDiligenciaAReporte);
                this.mergeTodos(false);
              },
              error: () => { this.reportesDiligencias = []; this.mergeTodos(false); }
            });
        }
      });
  }

  // DISEÑO GRÁFICO
  private estadoDesdeIlustracion(d: any): 'pendiente' | 'proceso' | 'resuelto' | 'cancelado' {
    const historial = Array.isArray(d?.estado_reporte) ? d.estado_reporte : [];
    if (!historial.length) return 'pendiente';
    const last = (historial[historial.length - 1]?.estado_reporte || '').toString().toLowerCase();
    if (last === 'finalizado') return 'resuelto';
    if (last === 'reportado')  return 'cancelado';
    if (['procesando','informe','informado'].includes(last)) return 'proceso';
    return 'pendiente';
  }
  private getIlustracionUserId(p: any): string {
    const candidates = [
      p?.id_usuario, p?.id_user, p?.usuario_id, p?.user_id, p?.usuario?.id,
      p?.rolreporte?.id_usuario, p?.rolreporte?.users?.id
    ];
    const found = candidates.find(v => v !== undefined && v !== null && v !== '');
    return found !== undefined ? String(found).trim() : '';
  }
  private coincidePorIdentidadIlustracion(p: any): boolean {
    const emailP = (p?.email || p?.rolreporte?.users?.email || '').toString().toLowerCase().trim();
    const nombreP = (p?.nameuser || p?.usuario || '').toString().toLowerCase().trim();
    const emailPerfil = (this.email || '').toLowerCase().trim();
    const nombrePerfil = (this.nombre || '').toLowerCase().trim();
    return (!!emailPerfil && emailP === emailPerfil) || (!!nombrePerfil && nombreP === nombrePerfil);
  }
  private adaptarIlustracionAReporte = (d: any): Reporte => {
    const fechaStr = d?.fecha_final || d?.fecha_inicial || d?.created_at || d?.fecha || null;
    const fecha = fechaStr ? new Date(fechaStr) : null;
    const titulo = d?.nombre_disenio || 'Diseño';
    const detalle = [
      d?.tipo_archivo ? `Tipo: ${d.tipo_archivo}` : '',
      d?.especificaciones ? d.especificaciones : ''
    ].filter(Boolean).join(' · ');
    return {
      folio: d?.id_reporte_grafico ?? d?.id ?? d?.id_rol_reporte ?? '',
      tipo: 'Diseño gráfico',
      asunto: titulo,
      descripcion: detalle,
      estado: this.estadoDesdeIlustracion(d),
      fecha
    };
  };
  private cargarIlustracionesUsuario(resetPagina = false) {
    if (!this.usuario_id) return;
    if (resetPagina) this.paginator.page = 1;
    this.ui.cargando = true;

    const perfilId = String(this.usuario_id);
    this.IlustracionesServices.listGraficoCommon(perfilId)
      .pipe(finalize(() => (this.ui.cargando = false)))
      .subscribe({
        next: (resp: any) => {
          const common = (resp?.reporte?.data ?? resp?.reporte ?? resp?.data ?? []) as any[];
          let propios = common.filter((it: any) => this.getIlustracionUserId(it) === perfilId);
          if (!propios.length && common.length) {
            propios = common.filter((it: any) => this.coincidePorIdentidadIlustracion(it));
          }
          if (propios.length) {
            this.reportesIlustraciones = propios.map(this.adaptarIlustracionAReporte);
            this.mergeTodos(false);
            return;
          }
          this.ui.cargando = true;
          this.IlustracionesServices.listGrafico()
            .pipe(finalize(() => (this.ui.cargando = false)))
            .subscribe({
              next: (all: any) => {
                const arr2 = (all?.reportes?.data ?? all?.reporte?.data ?? all?.data ?? []) as any[];
                let base = arr2.filter((it: any) => this.getIlustracionUserId(it) === perfilId);
                if (!base.length && arr2.length) base = arr2.filter((it: any) => this.coincidePorIdentidadIlustracion(it));
                this.reportesIlustraciones = base.map(this.adaptarIlustracionAReporte);
                this.mergeTodos(false);
              },
              error: () => { this.reportesIlustraciones = []; this.mergeTodos(false); }
            });
        },
        error: () => {
          this.IlustracionesServices.listGrafico()
            .pipe(finalize(() => (this.ui.cargando = false)))
            .subscribe({
              next: (all: any) => {
                const arr2 = (all?.reportes?.data ?? all?.reporte?.data ?? all?.data ?? []) as any[];
                let base = arr2.filter((it: any) => this.getIlustracionUserId(it) === perfilId);
                if (!base.length && arr2.length) base = arr2.filter((it: any) => this.coincidePorIdentidadIlustracion(it));
                this.reportesIlustraciones = base.map(this.adaptarIlustracionAReporte);
                this.mergeTodos(false);
              },
              error: () => { this.reportesIlustraciones = []; this.mergeTodos(false); }
            });
        }
      });
  }

  // COMUNICADOS
  private estadoDesdeComunicado(c: any): 'pendiente' | 'proceso' | 'resuelto' | 'cancelado' {
    const e = (c?.rolreporte?.estado_rol_reporte ?? c?.estado ?? '').toString();
    if (e === '1') return 'proceso';     // vigente
    if (e === '2') return 'cancelado';   // expirado
    return 'pendiente';
  }
  private getComunicadoUserId(p: any): string {
    const candidates = [
      p?.id_usuario, p?.usuario_id, p?.user_id, p?.id_user, p?.usuario?.id,
      p?.rolreporte?.id_usuario, p?.rolreporte?.users?.id
    ];
    const found = candidates.find(v => v !== undefined && v !== null && v !== '');
    return found !== undefined ? String(found).trim() : '';
  }
  private coincidePorIdentidadComunicado(p: any): boolean {
    const emailP = (p?.rolreporte?.users?.email || p?.email || '').toString().toLowerCase().trim();
    const nombreP = (p?.nameuser || p?.usuario || '').toString().toLowerCase().trim();
    const emailPerfil = (this.email || '').toLowerCase().trim();
    const nombrePerfil = (this.nombre || '').toLowerCase().trim();
    return (!!emailPerfil && emailP === emailPerfil) || (!!nombrePerfil && nombreP === nombrePerfil);
  }
  private adaptarComunicadoAReporte = (c: any): Reporte => {
    const fechaStr = c?.fecha_inicial || c?.created_at || c?.fecha || null;
    const fecha = fechaStr ? new Date(fechaStr) : null;
    const titulo = c?.titulo || c?.asunto || 'Comunicado';
    const fin = c?.fecha_final ? ` | Fin: ${String(c.fecha_final).split(' ')[0]}` : '';
    const canales = [
      (c?.tipo_comunicado === '1' || c?.tipo_comunicado === 1) ? 'Correo' : '',
      (c?.tipo_comunicado === '2' || c?.tipo_comunicado === 2) ? 'TV'     : '',
      (c?.tipo_comunicado === '3' || c?.tipo_comunicado === 3) ? 'Pantalla' : ''
    ].filter(Boolean).join('/');
    const detalle = [
      canales ? `Canal: ${canales}` : '',
      c?.descripcion || c?.detalle || ''
    ].filter(Boolean).join(' · ');
    return {
      folio: c?.id_reporte_comunicado ?? c?.id ?? '',
      tipo: 'Comunicados',
      asunto: titulo + fin,
      descripcion: detalle,
      estado: this.estadoDesdeComunicado(c),
      fecha
    };
  };
  private cargarComunicadosUsuario(resetPagina = false) {
    if (!this.usuario_id) return;
    if (resetPagina) this.paginator.page = 1;
    this.ui.cargando = true;

    const perfilId = String(this.usuario_id);

    const common$ = (this.ComunicadosServices as any).listComunicadosCommon
      ? (this.ComunicadosServices as any).listComunicadosCommon(perfilId)
      : null;

    const handleAll = () => {
      this.ui.cargando = true;
      this.ComunicadosServices.listComunicados()
        .pipe(finalize(() => (this.ui.cargando = false)))
        .subscribe({
          next: (resp: any) => {
            const arr = (resp?.usuarios?.data ?? resp?.data ?? []) as any[];
            let propios = arr.filter((it: any) => this.getComunicadoUserId(it) === perfilId);
            if (!propios.length && arr.length) propios = arr.filter((it: any) => this.coincidePorIdentidadComunicado(it));
            this.reportesComunicados = propios.map(this.adaptarComunicadoAReporte);
            this.mergeTodos(false);
          },
          error: () => { this.reportesComunicados = []; this.mergeTodos(false); }
        });
    };

    if (common$?.subscribe) {
      common$
        .pipe(finalize(() => {}))
        .subscribe({
          next: (resp: any) => {
            const common = (resp?.usuarios?.data ?? resp?.data ?? []) as any[];
            let propios = common.filter((it: any) => this.getComunicadoUserId(it) === perfilId);
            if (!propios.length && common.length) propios = common.filter((it: any) => this.coincidePorIdentidadComunicado(it));
            if (propios.length) {
              this.reportesComunicados = propios.map(this.adaptarComunicadoAReporte);
              this.mergeTodos(false);
            } else {
              handleAll();
            }
          },
          error: handleAll
        });
    } else {
      handleAll();
    }
  }

  // QUEJAS / SUGERENCIAS
  private estadoDesdeQueja(q: any): 'pendiente' | 'proceso' | 'resuelto' | 'cancelado' {
    const estados = Array.isArray(q?.estado_reporte) ? q.estado_reporte : [];
    if (!estados.length) return 'pendiente';
    const ultimo = (estados[estados.length - 1]?.estado_reporte || '').toString();
    if (ultimo === 'Aprobado') return 'resuelto';
    if (ultimo === 'Reportado') return 'cancelado';
    if (['RH','Director','Contralor','Informe','Informado','Proceso'].includes(ultimo)) return 'proceso';
    return 'pendiente';
  }
  private getQuejaUserId(q: any): string {
    const candidates = [ q?.user_id, q?.users?.id, q?.id_usuario, q?.usuario_id, q?.id_user, q?.userId ];
    const found = candidates.find(v => v !== undefined && v !== null && v !== '');
    return found !== undefined ? String(found).trim() : '';
  }
  private coincidePorIdentidadQueja(q: any): boolean {
    const emailQ = (q?.email || q?.users?.email || '').toString().toLowerCase().trim();
    const nombreQ = (q?.nameuser || q?.usuario || '').toString().toLowerCase().trim();
    const emailPerfil = (this.email || '').toLowerCase().trim();
    const nombrePerfil = (this.nombre || '').toLowerCase().trim();
    return (!!emailPerfil && emailQ === emailPerfil) || (!!nombrePerfil && nombreQ === nombrePerfil);
  }
  private adaptarQuejaAReporte = (q: any): Reporte => {
    const fechaStr = q?.created_at || q?.fecha || null;
    const fecha = fechaStr ? new Date(fechaStr) : null;
    const asunto = (q?.tipo ? String(q.tipo).charAt(0).toUpperCase() + String(q.tipo).slice(1) : 'Queja/Sugerencia');
    return {
      folio: q?.id_reporte_queja ?? q?.id ?? '',
      tipo: 'Quejas/Sugerencias',
      asunto,
      descripcion: q?.descripcion || '',
      estado: this.estadoDesdeQueja(q),
      fecha
    };
  };
  private cargarQuejasUsuario(resetPagina = false) {
    if (!this.usuario_id) return;
    if (resetPagina) this.paginator.page = 1;
    this.ui.cargando = true;

    const perfilId = String(this.usuario_id);
    const common$ = (this.QuejasServices as any).listQuejasCommon
      ? (this.QuejasServices as any).listQuejasCommon(perfilId)
      : null;

    const handleAll = () => {
      this.ui.cargando = true;
      this.QuejasServices.listQuejas?.()
        ?.pipe(finalize(() => (this.ui.cargando = false)))
        .subscribe({
          next: (resp: any) => {
            const all = (resp?.reportes?.data ?? resp?.reportes ?? resp?.data ?? []) as any[];
            let propios = all.filter((it: any) => this.getQuejaUserId(it) === perfilId);
            if (!propios.length && all.length) propios = all.filter((it: any) => this.coincidePorIdentidadQueja(it));
            this.reportesQuejas = propios.map(this.adaptarQuejaAReporte);
            this.mergeTodos(false);
          },
          error: () => { this.reportesQuejas = []; this.mergeTodos(false); }
        });
    };

    if (common$?.subscribe) {
      common$
        .pipe(finalize(() => {}))
        .subscribe({
          next: (resp: any) => {
            const common = (resp?.reporte?.data ?? resp?.reporte ?? resp?.data ?? []) as any[];
            let propios = common.filter((it: any) => this.getQuejaUserId(it) === perfilId);
            if (!propios.length && common.length) propios = common.filter((it: any) => this.coincidePorIdentidadQueja(it));
            if (propios.length) {
              this.reportesQuejas = propios.map(this.adaptarQuejaAReporte);
              this.mergeTodos(false);
            } else {
              handleAll();
            }
          },
          error: handleAll
        });
    } else {
      handleAll();
    }
  }

  // POLÍTICAS
  private estadoDesdePolitica(p: any): 'pendiente' | 'proceso' | 'resuelto' | 'cancelado' {
    const e = (p?.estado_politica ?? p?.estado ?? '').toString();
    if (e === '1') return 'proceso';
    if (['0','2'].includes(e)) return 'cancelado';
    return 'pendiente';
  }
  private getPoliticaUserId(p: any): string {
    const candidates = [ p?.id_usuario, p?.usuario_id, p?.user_id, p?.users?.id, p?.rolreporte?.id_usuario ];
    const found = candidates.find(v => v !== undefined && v !== null && v !== '');
    return found !== undefined ? String(found).trim() : '';
  }
  private coincidePorIdentidadPolitica(p: any): boolean {
    const emailP = (p?.email || p?.users?.email || '').toString().toLowerCase().trim();
    const nombreP = (p?.name || p?.nameuser || p?.usuario || '').toString().toLowerCase().trim();
    const emailPerfil = (this.email || '').toLowerCase().trim();
    const nombrePerfil = (this.nombre || '').toLowerCase().trim();
    return (!!emailPerfil && emailP === emailPerfil) || (!!nombrePerfil && nombreP === nombrePerfil);
  }
  private adaptarPoliticaAReporte = (p: any): Reporte => {
    const fechaStr = p?.fecha_inicial || p?.created_at || p?.fecha || null;
    const fecha = fechaStr ? new Date(fechaStr) : null;
    const extra = [p?.area, p?.departamento].filter(Boolean).join(' · ');
    const archivo = p?.ruta_archivo ? 'Archivo disponible' : '';
    const desc = [extra, archivo].filter(Boolean).join(' | ');
    return {
      folio: p?.id_politica ?? p?.id ?? '',
      tipo: 'Políticas',
      asunto: p?.titulo_politica || 'Política',
      descripcion: desc,
      estado: this.estadoDesdePolitica(p),
      fecha
    };
  };
  private cargarPoliticasUsuario(resetPagina = false) {
    if (!this.usuario_id) return;
    if (resetPagina) this.paginator.page = 1;
    this.ui.cargando = true;

    const perfilId = String(this.usuario_id);
    this.PoliticaServices.listPoliticas()
      .pipe(finalize(() => (this.ui.cargando = false)))
      .subscribe({
        next: (resp: any) => {
          const arr = (resp?.politicas?.data ?? resp?.politicas ?? resp?.data ?? []) as any[];
          let propios = arr.filter((it: any) => this.getPoliticaUserId(it) === perfilId);
          if (!propios.length && arr.length) propios = arr.filter((it: any) => this.coincidePorIdentidadPolitica(it));
          this.reportesPoliticas = propios.map(this.adaptarPoliticaAReporte);
          this.mergeTodos(false);
        },
        error: () => { this.reportesPoliticas = []; this.mergeTodos(false); }
      });
  }

  /** Aplica filtros paginación */
  private mergeTodos(applyServer = false) {
    this.todosReportes = [
      ...this.reportesSolicitudes,
      ...this.reportesReclutamiento,
      ...this.reportesSoporte,
      ...this.reportesInsumos,
      ...this.reportesGastos,
      ...this.reportesPaqueteria,
      ...this.reportesVehicular,
      ...this.reportesVisitas,
      ...this.reportesSala,
      ...this.reportesDiligencias,
      ...this.reportesIlustraciones,
      ...this.reportesComunicados,
      ...this.reportesQuejas,
      ...this.reportesPoliticas,
    ];
    this.aplicarFiltros(applyServer);
  }

  // ====== REPORTES: UI helpers ======
  tiposFiltrados(): string[] {
    const q = (this.ui.tipoQuery || '').toLowerCase().trim();
    if (!q) return this.tiposReportes;
    return this.tiposReportes.filter(t => t.toLowerCase().includes(q));
  }

 // ====== INCIDENCIAS (perfil) ======
public incidenciasUsuario: any[] = [];
public incidenciasFiltradas: any[] = [];
public incidencia_selected: any = null;


//  paginación 
public incPaginator = {
  page: 1,
  perPage: 10,  
  pages: 1,
  prev: false,
  next: false,
  total: 0,
};
public incidenciasPage: any[] = []; // página actual para la tabla

public setIncPerPage(n: number) {
  this.incPaginator.perPage = n || 10;
  this.incPaginator.page = 1;
  this._aplicarFiltrosIncidencias();
}
public goPrevInc() { 
  if (!this.incPaginator.prev) return;
  this.incPaginator.page--;
  this._aplicarFiltrosIncidencias();
}
public goNextInc() { 
  if (!this.incPaginator.next) return;
  this.incPaginator.page++;
  this._aplicarFiltrosIncidencias();
}


// Filtros
public incFiltros = {
  search: '' as string,
  from: '' as string,   // YYYY-MM-DD
  to: '' as string,     // YYYY-MM-DD
  estado: '' as '' | 'Pendiente' | 'En revisión' | 'Justificada' | 'No justificada' | 'Cerrada',
};

// Mapeo de estado 
getEstadoTextoInc(i: any): { style: string; nombre: string } {
  const e = (i?.estado_incidencia ?? 'Pendiente').toString();
  switch (e) {
    case 'En revisión':     return { style: 'status-blue',   nombre: 'En revisión' };
    case 'Justificada':     return { style: 'status-green',  nombre: 'Justificada' };
    case 'No justificada':  return { style: 'status-red',    nombre: 'No justificada' };
    case 'Cerrada':         return { style: 'status-purple', nombre: 'Cerrada' };
    case 'Pendiente':
    default:                return { style: 'status-orange', nombre: 'Pendiente' };
  }
}

// Helpers para identificar al usuario consultado
private _getIncUserId(row: any): string {
  const cands = [row?.id_usuario, row?.usuario_id, row?.user_id, row?.id_user, row?.dactilar?.users?.id];
  const found = cands.find(v => v !== undefined && v !== null && v !== '');
  return found !== undefined ? String(found).trim() : '';
}
private _coincideIncPorIdentidad(row: any): boolean {
  const nombreRow = (row?.name || row?.dactilar?.users?.name || '').toString().trim().toLowerCase();
  const nombrePerfil = (this.nombre || '').toLowerCase().trim();
  return !!nombrePerfil && !!nombreRow && (nombreRow === nombrePerfil || nombreRow.includes(nombrePerfil));
}

//  incidencias del usuario consultado
private cargarIncidenciasUsuario(): void {
  if (!this.usuario_id) { this.incidenciasUsuario = []; this._aplicarFiltrosIncidencias(); return; }

  const perfilId = String(this.usuario_id);

  //  por usuario
  this.IncidenciasService.listIncidenciaCommon(perfilId).subscribe({
    next: (resp: any) => {
      const common = (resp?.incidencias?.data ?? resp?.incidencias ?? resp?.data ?? []) as any[];

      //sino filtramos
      let propios = common;
      if (propios.length && this._getIncUserId(propios[0]) !== perfilId) {
        propios = common.filter(r => this._getIncUserId(r) === perfilId);
        if (!propios.length) propios = common.filter(r => this._coincideIncPorIdentidad(r));
      }

      this.incidenciasUsuario = propios;
      this._aplicarFiltrosIncidencias();
    },
    error: _ => {
      // 2) Fallback: todas y filtrar local
      this.IncidenciasService.listIncidencia().subscribe({
        next: (all: any) => {
          const arr = (all?.incidencias?.data ?? all?.incidencias ?? all?.data ?? []) as any[];
          let propios = arr.filter(r => this._getIncUserId(r) === perfilId);
          if (!propios.length) propios = arr.filter(r => this._coincideIncPorIdentidad(r));
          this.incidenciasUsuario = propios;
          this._aplicarFiltrosIncidencias();
        },
        error: _2 => { this.incidenciasUsuario = []; this._aplicarFiltrosIncidencias(); }
      });
    }
  });
}

private _aplicarFiltrosIncidencias(): void {
  const s = (this.incFiltros.search || '').toLowerCase().trim();
  const from = this.incFiltros.from ? new Date(this.incFiltros.from + 'T00:00:00') : null;
  const to   = this.incFiltros.to   ? new Date(this.incFiltros.to   + 'T23:59:59') : null;
  const estado = this.incFiltros.estado || '';

  let arr = [...this.incidenciasUsuario];

  if (s) {
    arr = arr.filter(r =>
      (r?.name || r?.dactilar?.users?.name || '').toString().toLowerCase().includes(s) ||
      (r?.departamento || r?.dactilar?.users?.departamento || '').toString().toLowerCase().includes(s) ||
      (r?.motivo_incidencia || '').toString().toLowerCase().includes(s) ||
      (r?.estado_incidencia || '').toString().toLowerCase().includes(s)
    );
  }

  if (from || to) {
    arr = arr.filter(r => {
      const raw = (r?.fecha_incidencia || '').toString();
      const dStr = raw.includes(' ') ? raw.split(' ')[0] : raw;
      const d = new Date(dStr + 'T00:00:00');
      if (isNaN(+d)) return false;
      if (from && d < from) return false;
      if (to && d > to) return false;
      return true;
    });
  }

  if (estado) arr = arr.filter(r => (r?.estado_incidencia || 'Pendiente').toString() === estado);

  // Orden por fecha desc
  arr.sort((a, b) => {
    const aStr = (a?.fecha_incidencia || '').toString();
    const bStr = (b?.fecha_incidencia || '').toString();
    const aD = new Date((aStr.includes(' ') ? aStr.split(' ')[0] : aStr) + 'T00:00:00');
    const bD = new Date((bStr.includes(' ') ? bStr.split(' ')[0] : bStr) + 'T00:00:00');
    return (+bD) - (+aD);
  });

  this.incidenciasFiltradas = arr;

  // === Paginación ===
  this.incPaginator.total = arr.length;
  this.incPaginator.pages = Math.max(1, Math.ceil(this.incPaginator.total / this.incPaginator.perPage));
  if (this.incPaginator.page > this.incPaginator.pages) this.incPaginator.page = this.incPaginator.pages;

  const start = (this.incPaginator.page - 1) * this.incPaginator.perPage;
  const end   = start + this.incPaginator.perPage;
  this.incidenciasPage = arr.slice(start, end);

  this.incPaginator.prev = this.incPaginator.page > 1;
  this.incPaginator.next = this.incPaginator.page < this.incPaginator.pages;
}


// setters para el HTML
public setIncSearch(v: string) { this.incFiltros.search = v || ''; this._aplicarFiltrosIncidencias(); }
public setIncFrom(v: string)   { this.incFiltros.from   = v || ''; this._aplicarFiltrosIncidencias(); }
public setIncTo(v: string)     { this.incFiltros.to     = v || ''; this._aplicarFiltrosIncidencias(); }
public setIncEstado(v: string) { this.incFiltros.estado = (v as any) || ''; this._aplicarFiltrosIncidencias(); }



  // ====== Filtros y paginación para reportes unificados ======
  setSearch(v: string) { this.filtros.search = (v || '').trim(); this.queueFilter(); }
  setFrom(v: string)   { this.filtros.from = v || ''; this.queueFilter(); }
  setTo(v: string)     { this.filtros.to   = v || ''; this.queueFilter(); }
  setEstado(v: string) { this.filtros.estado = v || ''; this.queueFilter(); }

  onTipoChange(t: string, ev: Event) {
    const checked = (ev.target as HTMLInputElement).checked;
    this.toggleTipo(t, checked);
  }
  toggleTipo(t: string, checked: boolean) {
    const set = new Set(this.filtros.tipos);
    if (checked) set.add(t); else set.delete(t);
    this.filtros.tipos = Array.from(set);
    this.queueFilter();
  }
  clearTipos() { this.filtros.tipos = []; this.queueFilter(); }

  aplicarFiltros(recargarServidor = true) {
    if (recargarServidor) {
      this.cargarSolicitudesUsuario(true);
      this.cargarReclutamientoUsuario(true);
      this.cargarSoporteUsuario(true);
      this.cargarInsumosUsuario(true);
      this.cargarGastosUsuario(true);
      this.cargarPaqueteriaUsuario(true);
      this.cargarVehicularUsuario(true);
      this.cargarVisitasUsuario(true);
      this.cargarSalaUsuario(true);
      this.cargarDiligenciasUsuario(true);
      this.cargarIlustracionesUsuario(true);
      this.cargarComunicadosUsuario(true);
      this.cargarQuejasUsuario(true);
      this.cargarPoliticasUsuario(true);
      return;
    }

    const s = (this.filtros.search || '').trim().toLowerCase();
    const from = this.filtros.from ? new Date(this.filtros.from + 'T00:00:00') : null;
    const to   = this.filtros.to   ? new Date(this.filtros.to   + 'T23:59:59') : null;
    const estadoSel = this.filtros.estado || '';
    const tiposSel = this.filtros.tipos.length ? new Set(this.filtros.tipos) : null;

    let arr = [...this.todosReportes];

    if (s) {
      arr = arr.filter(r =>
        (r.folio + '').toLowerCase().includes(s) ||
        (r.asunto || '').toLowerCase().includes(s) ||
        (r.descripcion || '').toLowerCase().includes(s) ||
        (r.tipo || '').toLowerCase().includes(s)
      );
    }
    if (from) arr = arr.filter(r => r.fecha ? new Date(r.fecha) >= from : false);
    if (to)   arr = arr.filter(r => r.fecha ? new Date(r.fecha) <= to   : false);
    if (estadoSel) arr = arr.filter(r => (r.estado || '').toString().toLowerCase() === estadoSel);
    if (tiposSel)   arr = arr.filter(r => tiposSel.has(r.tipo));

    arr.sort((a, b) => (+new Date(b.fecha || 0)) - (+new Date(a.fecha || 0)));

    this.resumen = this.calcularResumen(arr);

    this.grupos = {};
    const start = (this.paginator.page - 1) * this.paginator.perPage;
    const end = start + this.paginator.perPage;
    this.itemsFiltrados = arr.slice(start, end);
    this.paginator.total = arr.length;
    this.paginator.pages = Math.max(1, Math.ceil(this.paginator.total / this.paginator.perPage));
    this.paginator.prev = this.paginator.page > 1;
    this.paginator.next = this.paginator.page < this.paginator.pages;
  }

  limpiarFiltros() {
    this.filtros = { search: '', from: '', to: '', tipos: [], estado: '', groupBy: '' };
    this.paginator.page = 1;
    this.aplicarFiltros(true);
  }

  goPrev() { if (!this.paginator.prev) return; this.paginator.page--; this.aplicarFiltros(false); }
  goNext() { if (!this.paginator.next) return; this.paginator.page++; this.aplicarFiltros(false); }

  toggleGrupo(k: string) { this.ui.openGroups[k] = !this.ui.openGroups[k]; }

  private calcularResumen(arr: Reporte[]): ResumenEstados {
    const res: ResumenEstados = { pendiente: 0, proceso: 0, resuelto: 0, cancelado: 0, total: arr.length };
    for (const r of arr) {
      const e = (r.estado || '').toString().toLowerCase();
      if (e === 'pendiente') res.pendiente++;
      else if (e === 'proceso') res.proceso++;
      else if (e === 'resuelto') res.resuelto++;
      else if (e === 'cancelado') res.cancelado++;
    }
    return res;
  }

}
