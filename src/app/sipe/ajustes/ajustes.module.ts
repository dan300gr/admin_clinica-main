import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AjustesRoutingModule } from './ajustes-routing.module';
import { AjustesComponent } from './ajustes.component';
import { ListAjustesComponent } from './list-ajustes/list-ajustes.component';

import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';
import { ControlOperativoComponent } from './control-operativo/control-operativo.component';

@NgModule({
  declarations: [
    AjustesComponent,
    ListAjustesComponent,
    ControlOperativoComponent
  ],
  imports: [
    CommonModule,
    AjustesRoutingModule,
    //
    SharedModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    RouterModule,
  ]
})
export class AjustesModule { }
