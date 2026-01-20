import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ComunicadosRoutingModule } from './comunicados-routing.module';
import { ComunicadosComponent } from './comunicados.component';
import { AddComunicadoComponent } from './add-comunicado/add-comunicado.component';
import { EditComunicadoComponent } from './edit-comunicado/edit-comunicado.component';
import { ListComunicadoComponent } from './list-comunicado/list-comunicado.component';


import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';


@NgModule({
  declarations: [
    ComunicadosComponent,
    AddComunicadoComponent,
    EditComunicadoComponent,
    ListComunicadoComponent,
  ],
  imports: [
    CommonModule,
    ComunicadosRoutingModule,
    SharedModule,
    //
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    RouterModule,
  ]
})
export class ComunicadosModule { }
