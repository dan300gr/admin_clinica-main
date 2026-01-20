import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { InventarioRoutingModule } from './inventario-routing.module';
import { InventarioComponent } from './inventario.component';
import { ListInventarioComponent } from './list-inventario/list-inventario.component';
import { EditInventarioComponent } from './edit-inventario/edit-inventario.component';
import { AddInventarioComponent } from './add-inventario/add-inventario.component';

import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';
import { AddResguardoComponent } from './add-resguardo/add-resguardo.component';
import { ListResguardoComponent } from './list-resguardo/list-resguardo.component';
import { InventarioGeneralComponent } from './inventario-general/inventario-general.component';
import { EditBodegaComponent } from './edit-bodega/edit-bodega.component';
import { RequestArchivoComponent } from './request-archivo/request-archivo.component';
import { EditRequestComponent } from './edit-request/edit-request.component';

@NgModule({
  declarations: [
    InventarioComponent,
    ListInventarioComponent,
    EditInventarioComponent,
    AddInventarioComponent,
    AddResguardoComponent,
    ListResguardoComponent,
    InventarioGeneralComponent,
    EditBodegaComponent,
    RequestArchivoComponent,
    EditRequestComponent
  ],
  imports: [
    CommonModule,
    InventarioRoutingModule,
    //
    SharedModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    RouterModule,
    // RouterModule,
    // AddInventarioComponent,
  ]
})
export class InventarioModule { }
