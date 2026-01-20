import { Component, NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SipeComponent } from './sipe.component';
import { AuthGuard } from '../shared/gaurd/auth.guard';

const routes: Routes = [
  {
    path: '',
    component: SipeComponent,
    canActivate: [AuthGuard],
    children: [
      {
        path: 'roles',
        loadChildren: () =>
          import('./roles/roles.module').then((m) => m.RolesModule),
      },
      {
        path: 'usuarios',
        loadChildren: () =>
          import('./usuarios/usuarios.module').then((m) => m.UsuariosModule),
      },
      {
        path: 'nominas',
        loadChildren: () =>
          import('./nominas/nominas.module').then((m) => m.NominasModule),
      },
      {
        path: 'empresas',
        loadChildren: () =>
          import('./empresas/empresas.module').then((m) => m.EmpresasModule),
      },
      {
        path: 'comunicados',
        loadChildren: () =>
          import('./comunicados/comunicados.module').then((m) => m.ComunicadosModule),
      },
            {
        path: 'quejas',
        loadChildren: () =>
          import('./quejas/quejas.module').then((m) => m.QuejasModule),
      },
      {
        path: 'salud',
        loadChildren: () =>
          import('./salud/salud.module').then((m) => m.SaludModule),
      },
      {
        path: 'sala',
        loadChildren: () =>
          import('./sala/sala.module').then((m) => m.SalaModule),
      },
      {
        path: 'ilustraciones',
        loadChildren: () =>
          import('./ilustraciones/ilustraciones.module').then((m) => m.IlustracionesModule),
      },
      {
        path: 'incidencias',
        loadChildren: () =>
          import('./incidencias/incidencias.module').then((m) => m.IncidenciasModule),
      },
      {
        path: 'insumos',
        loadChildren: () =>
          import('./insumos/insumos.module').then((m) => m.InsumosModule),
      },
      {
        path: 'inventario',
        loadChildren: () =>
          import('./inventario/inventario.module').then((m) => m.InventarioModule),
      },
      {
        path: 'mantenimiento',
        loadChildren: () =>
          import('./mantenimiento/mantenimiento.module').then((m) => m.MantenimientoModule),
      },
      {
        path: 'permisos',
        loadChildren: () =>
          import('./permisos/permisos.module').then((m) => m.PermisosModule),
      },
      {
        path: 'reclutamiento',
        loadChildren: () =>
          import('./reclutamiento/reclutamiento.module').then((m) => m.ReclutamientoModule),
      },
      {
        path: 'servehicular',
        loadChildren: () =>
          import('./servehicular/servehicular.module').then((m) => m.ServehicularModule),
      },
      {
        path: 'viaticos',
        loadChildren: () =>
          import('./viaticos/viaticos.module').then((m) => m.ViaticosModule),
      },
      {
        path: 'paqueteria',
        loadChildren: () =>
          import('./paqueteria/paqueteria.module').then((m) => m.PaqueteriaModule),
      },
      {
        path: 'visitas',
        loadChildren: () =>
          import('./visitas/visitas.module').then((m) => m.VisitasModule),
      },
      {
        path: 'diligencias',
        loadChildren: () =>
          import('./diligencias/diligencias.module').then((m) => m.DiligenciasModule),
      },
      {
        path: 'ajustes',
        loadChildren: () =>
          import('./ajustes/ajustes.module').then((m) => m.AjustesModule),
      },
      {
        path: 'politicas',
        loadChildren: () =>
          import('./politicas/politicas.module').then((m) => m.PoliticasModule),
      },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SipeRoutingModule { }
