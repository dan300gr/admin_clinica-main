import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AjustesComponent } from './ajustes.component';
import { ListAjustesComponent } from './list-ajustes/list-ajustes.component';
import { ControlOperativoComponent } from './control-operativo/control-operativo.component';

const routes: Routes = [{
  path: '',
  component: AjustesComponent,
  children: [
    // {
    //   path: 'list-mantenimiento',
    //   component: ListMantenimientoComponent
    // },
    {
      path: 'list-ajustes',
      component: ListAjustesComponent,
      data: { breadcrumb: 'Lista ajustes' }
    },
    {
      path: 'control-operativo',
      component: ControlOperativoComponent,
      data: { breadcrumb: 'Control operativo' }
    },
  ]
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AjustesRoutingModule {



}
