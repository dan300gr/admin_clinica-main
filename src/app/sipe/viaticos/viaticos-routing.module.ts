import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ViaticosComponent } from './viaticos.component';
import { AddViaticosComponent } from './add-viaticos/add-viaticos.component';
import { ListViaticosComponent } from './list-viaticos/list-viaticos.component';
import { EditViaticosComponent } from './edit-viaticos/edit-viaticos.component';
import { AddComprobantesComponent } from './add-comprobantes/add-comprobantes.component';

const routes: Routes = [{
  path: '',
  component: ViaticosComponent,
  children: [
    {
      path: 'add-viaticos',
      component: AddViaticosComponent,
      data: { breadcrumb: 'Añadir gastos' }
    },
    {
      path: 'list-viaticos',
      component: ListViaticosComponent,
      data: { breadcrumb: 'Lista gastos' }
    },
    {
      path: 'list-viaticos/edit-viaticos/:id',
      component: EditViaticosComponent,
      data: { breadcrumb: 'Editar gastos' }
    },
    {
      path: 'list-viaticos/add-comprobante/:id',
      component: AddComprobantesComponent,
      data: { breadcrumb: 'Añadir comprobantes' }
    },
  ]
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ViaticosRoutingModule { }
