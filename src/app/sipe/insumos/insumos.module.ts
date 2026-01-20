import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { InsumosRoutingModule } from './insumos-routing.module';
import { InsumosComponent } from './insumos.component';
import { ListInsumosComponent } from './list-insumos/list-insumos.component';


import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';
import { RequestPapeleriaComponent } from './request-papeleria/request-papeleria.component';
import { RequestInsumosComponent } from './request-insumos/request-insumos.component';
import { EditRequestComponent } from './edit-request/edit-request.component';

@NgModule({
  declarations: [
    InsumosComponent,
    ListInsumosComponent,
    RequestPapeleriaComponent,
    RequestInsumosComponent,
    EditRequestComponent
  ],
  imports: [
    CommonModule,
    InsumosRoutingModule,
    //
    SharedModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    RouterModule,
  ]
})
export class InsumosModule { }
