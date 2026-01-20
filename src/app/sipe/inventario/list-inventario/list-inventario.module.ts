import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ListInventarioRoutingModule } from './list-inventario-routing.module';
import { ListInsumosComponent } from './list-insumos/list-insumos.component';
import { ListMobiliarioComponent } from './list-mobiliario/list-mobiliario.component';
import { ListComputoComponent } from './list-computo/list-computo.component';
import { ListArchivoComponent } from './list-archivo/list-archivo.component';
import { SharedModule } from 'src/app/shared/shared.module';


@NgModule({
  declarations: [
    ListInsumosComponent,
    ListMobiliarioComponent,
    ListComputoComponent,
    ListArchivoComponent
  ],
  imports: [
    CommonModule,
    ListInventarioRoutingModule,
    SharedModule,
  ]
})
export class ListInventarioModule { }
