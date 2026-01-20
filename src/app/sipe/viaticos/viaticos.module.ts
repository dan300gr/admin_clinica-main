import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ViaticosRoutingModule } from './viaticos-routing.module';
import { ViaticosComponent } from './viaticos.component';
import { AddViaticosComponent } from './add-viaticos/add-viaticos.component';
import { EditViaticosComponent } from './edit-viaticos/edit-viaticos.component';
import { ListViaticosComponent } from './list-viaticos/list-viaticos.component';

import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';
import { SelectorTipoPagoComponent } from './selector-tipo-pago/selector-tipo-pago.component';
import { AddComprobantesComponent } from './add-comprobantes/add-comprobantes.component';

@NgModule({
  declarations: [
    ViaticosComponent,
    AddViaticosComponent,
    EditViaticosComponent,
    ListViaticosComponent,
    SelectorTipoPagoComponent,
    AddComprobantesComponent
  ],
  imports: [
    CommonModule,
    ViaticosRoutingModule,
    //
    SharedModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    RouterModule,
  ],
  exports: [
    SelectorTipoPagoComponent
  ]
})
export class ViaticosModule { }
