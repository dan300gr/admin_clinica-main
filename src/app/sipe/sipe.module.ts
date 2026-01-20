import { NgModule } from '@angular/core';

import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';

import { SipeRoutingModule } from './sipe-routing.module';
import { SipeComponent } from './sipe.component';
import { SharedModule } from '../shared/shared.module';
import { PaqueteriaComponent } from './paqueteria/paqueteria.component';
import { TableComponentComponent } from './component/table-component/table-component.component';
// import { HasPermisoComponent } from '../shared/components/has-permiso/has-permiso.component';
// import { SharedModule } from '../shared/hared.module';

// import { HeaderComponent } from '../common-component/header/header.component';
// import { SidebarComponent } from '../common-component/sidebar/sidebar.component';


@NgModule({
  declarations: [
    SipeComponent,
    PaqueteriaComponent,
    TableComponentComponent,
    // HasPermisoComponent,
    // HeaderComponent,
    // SidebarComponent,
  ],
  imports: [
    CommonModule,
    SipeRoutingModule,
    SharedModule,
    TableModule
  ]
})
export class SipeModule { }
