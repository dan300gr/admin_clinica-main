import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DiligenciasComponent } from './diligencias.component';
import { AddDiligenciasComponent } from './add-diligencias/add-diligencias.component';
import { ListDiligenciasComponent } from './list-diligencias/list-diligencias.component';
import { EditDiligenciaComponent } from './edit-diligencia/edit-diligencia.component';
import { ListMensajeriaComponent } from './list-mensajeria/list-mensajeria.component';

const routes: Routes = [
  {
      path: '',
      component: DiligenciasComponent,
      children: [
        {
          path: 'add-diligencia',
          component: AddDiligenciasComponent,
          data: { breadcrumb: 'Añadir diligencia' }
        },
        {
          path: 'list-diligencia',
          component: ListDiligenciasComponent,
          data: { breadcrumb: 'Lista diligencias' }
        },
        {
          path: 'list-mensajeria',
          component: ListMensajeriaComponent,
          data: { breadcrumb: 'Mensajería' }
        },
        {
          path: 'list-diligencia/edit-diligencia/:id',
          component: EditDiligenciaComponent,
          data: { breadcrumb: 'Editar diligencia' }
        },
      ]
    }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DiligenciasRoutingModule { }
