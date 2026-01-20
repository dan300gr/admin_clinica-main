import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { InsumosComponent } from './insumos.component';
import { ListInsumosComponent } from './list-insumos/list-insumos.component';
import { RequestInsumosComponent } from './request-insumos/request-insumos.component';
import { RequestPapeleriaComponent } from './request-papeleria/request-papeleria.component';
import { EditRequestComponent } from './edit-request/edit-request.component';


const routes: Routes = [{
  path: '',
  component: InsumosComponent,
  children: [
    {
      path: 'list-insumos',
      component: ListInsumosComponent,
      data: { breadcrumb: 'Lista insumos' }
    },
    {
      path: 'request-insumos',
      component: RequestInsumosComponent,
      data: { breadcrumb: 'Solicitudes insumos' }
    },
    {
      path: 'request-insumos/edit-request/:id',
      component: EditRequestComponent,
      data: { breadcrumb: 'Editar solicitud' }
    },
  ]
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class InsumosRoutingModule { }
