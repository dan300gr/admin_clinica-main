import { Component, ViewChild } from '@angular/core';
import { ComunicadosService } from '../service/comunicados.service';
import { HasPermisoService } from 'src/app/shared/directives/has-permiso.service';
import { ModalImagenComponent } from '../../../shared/modal-imagen/modal-imagen.component';

@Component({
  selector: 'app-list-comunicado',
  templateUrl: './list-comunicado.component.html',
  styleUrls: ['./list-comunicado.component.scss']
})
export class ListComunicadoComponent {

  public comunicadoList: any = [];
  public comuni_selected: any;
  public user: any;
  @ViewChild('closebutton') closebutton: any;
  @ViewChild('modalImagen') modalImagen!: ModalImagenComponent;

  abrirModalImagen(imagen: string) {
    this.modalImagen.abrirModal(imagen);
  }

  constructor(
    public ComunicadoServices: ComunicadosService,
    public hasPermiso: HasPermisoService,
  ) {

  }

  ngOnInit() {
    this.user = this.ComunicadoServices.authservice.user;
    this.getTableData();
  }
  private getTableData(): void {
    this.comunicadoList = [];

    this.ComunicadoServices.listComunicados().subscribe((resp: any) => {
      this.comunicadoList = resp.usuarios.data;
      console.log(this.comunicadoList);
    })
  }

  selectComunicado(comunicado: any) {
    this.comuni_selected = comunicado;
  }

  deleteUsuario() {

    this.ComunicadoServices.deleteComunicados(this.comuni_selected.id_reporte_comunicado).subscribe((resp: any) => {
      console.log(resp);
      let INDEX = this.comunicadoList.findIndex((item: any) => item.id_reporte_comunicado == this.comuni_selected.id_reporte_comunicado);
      if (INDEX != -1) {
        this.comunicadoList.splice(INDEX, 1);
        this.comuni_selected = null;
        this.closebutton.nativeElement.click();
      }
    });
  }

}
