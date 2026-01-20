import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DiligenciasRoutingModule } from './diligencias-routing.module';
import { DiligenciasComponent } from './diligencias.component';
import { ListDiligenciasComponent } from './list-diligencias/list-diligencias.component';
import { AddDiligenciasComponent } from './add-diligencias/add-diligencias.component';
import { ListMensajeriaComponent } from './list-mensajeria/list-mensajeria.component';
import { ViaticosModule } from 'src/app/sipe/viaticos/viaticos.module';

import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';
import { EditDiligenciaComponent } from './edit-diligencia/edit-diligencia.component';

import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { GoogleMapsModule } from '@angular/google-maps';
// import { MapAdvancedMarker } from './map-advanced-marker';
// import { DataTablesModule } from 'angular-datatables';


@NgModule({
  declarations: [
    DiligenciasComponent,
    ListDiligenciasComponent,
    AddDiligenciasComponent,
    ListMensajeriaComponent,
    EditDiligenciaComponent
  ],
  imports: [
    CommonModule,
    DiligenciasRoutingModule,
    //
    SharedModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    RouterModule,
    MatAutocompleteModule,
    MatFormFieldModule,
    MatInputModule,
    GoogleMapsModule,
    ViaticosModule,
    // DataTablesModule   
  ]
})
export class DiligenciasModule { }
