import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { NominasComponent } from './nominas.component';
import { EditNominaComponent } from './edit-nomina/edit-nomina.component';
import { ListNominaComponent } from './list-nomina/list-nomina.component';
import { AddNominaComponent } from './add-nomina/add-nomina.component';

const routes: Routes = [{
  path: '',
  component: NominasComponent,
  children: [
    {
      path: 'add-nomina',
      component: AddNominaComponent,
      data: { breadcrumb: 'Añadir nómina' }
    },
    {
      path: 'list-nominas',
      component: ListNominaComponent
    },
    {
      path: 'list-nominas/edit-nomina/:id',
      component: EditNominaComponent
    }
  ]
}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class NominasRoutingModule { }
