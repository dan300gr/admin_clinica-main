import { Component, ViewChild } from '@angular/core';
import { PoliticasService } from '../service/politicas.service';
import { HasPermisoService } from 'src/app/shared/directives/has-permiso.service';


@Component({
  selector: 'app-list-politicas',
  templateUrl: './list-politicas.component.html',
  styleUrls: ['./list-politicas.component.scss']
})
export class ListPoliticasComponent {

  public politicasList: any = [];
  public politica_selected: any;
  public user: any;

  @ViewChild('closebutton') closebutton: any;

  constructor(
    public PoliticaServices: PoliticasService,
    public hasPermiso: HasPermisoService,

  ) {
  }

  ngOnInit() {
    this.user = this.PoliticaServices.authservice.user;
    this.getTableData();
  }
  private getTableData(): void {
    this.politicasList = [];

    this.PoliticaServices.listPoliticas().subscribe((resp: any) => {
      this.politicasList = resp.politicas.data;
      console.log(this.politicasList);
    })
  }

  selectPolitica(politica: any) {
    this.politica_selected = politica;
  }

  deleteUsuario() {

    this.PoliticaServices.deletePoliticas(this.politica_selected.id_politica).subscribe((resp: any) => {
      console.log(resp);
      let INDEX = this.politicasList.findIndex((item: any) => item.id_politica == this.politica_selected.id_politica);
      if (INDEX != -1) {
        this.politicasList.splice(INDEX, 1);
        this.politica_selected = null;
        this.closebutton.nativeElement.click();
      }
    });
  }
}
