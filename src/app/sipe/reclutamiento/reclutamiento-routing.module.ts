import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ReclutamientoComponent } from './reclutamiento.component';
import { AddReclutamientoComponent } from './add-reclutamiento/add-reclutamiento.component';
import { ListReclutamientoComponent } from './list-reclutamiento/list-reclutamiento.component';
import { EditReclutamientoComponent } from './edit-reclutamiento/edit-reclutamiento.component';

const routes: Routes = [{
  path: '',
  component: ReclutamientoComponent,
  children: [
    {
      path: 'add-reclutamiento',
      component: AddReclutamientoComponent,
      data: { breadcrumb: 'Añadir reclutamiento' }
    },
    {
      path: 'list-reclutamiento',
      component: ListReclutamientoComponent,
      data: { breadcrumb: 'Lista reclutamiento' }
    },
    {
      path: 'list-reclutamiento/edit-reclutamiento/:id',
      component: EditReclutamientoComponent,
      data: { breadcrumb: 'Editar reclutamiento' }
    },
  ]
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReclutamientoRoutingModule { }
