import { Component } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { NominasService } from '../service/nominas.service';
import { HasPermisoService } from 'src/app/shared/directives/has-permiso.service';

declare var $: any;
@Component({
  selector: 'app-list-nomina',
  templateUrl: './list-nomina.component.html',
  styleUrls: ['./list-nomina.component.scss']
})
export class ListNominaComponent {

  public nominasList: any = [];
  dataSource!: MatTableDataSource<any>;

  public showFilter = false;
  public searchDataValue = '';
  public lastIndex = 0;
  public pageSize = 10;
  public totalData = 0;
  public skip = 0;
  public limit: number = this.pageSize;
  public pageIndex = 0;
  public serialNumberArray: Array<number> = [];
  public currentPage = 1;
  public pageNumberArray: Array<number> = [];
  public pageSelection: Array<any> = [];
  public totalPages = 0;

  public nominas_generals: any = [];
  public nomina_selected: any;

  constructor(
    public NominaService: NominasService,
    public hasPermiso: HasPermisoService,

  ) {

  }

  abrirPDF(url:string): void {
    window.open(url, '_blank');
  }

  ngOnInit() {
    this.getTableData();
  }
  ngAfterViewInit(): void {
    this.hasPermiso.renderPluggingsDataTables();
  }
  private getTableData(): void {
    this.nominasList = [];
    this.serialNumberArray = [];

    this.NominaService.listNominas().subscribe((resp: any) => {

      console.log(resp);

      this.totalData = resp.nominas.data.length;
      this.nominas_generals = resp.nominas.data;
      this.getTableDataGeneral();

      this.dataSource = new MatTableDataSource<any>(this.nominasList);
      this.calculateTotalPages(this.totalData, this.pageSize);
    })
  }

  getTableDataGeneral() {
    this.nominasList = [];
    this.serialNumberArray = [];
    this.nominas_generals.map((res: any, index: number) => {
      const serialNumber = index + 1;
      if (index >= this.skip && serialNumber <= this.limit) {

        this.nominasList.push(res);
        this.serialNumberArray.push(serialNumber);
      }
    });
  };

  selectNomina(nomina: any) {
    this.nomina_selected = nomina;
  }

  deleteUsuario() {
    this.NominaService.deleteNomina(this.nomina_selected.id_recibo_nomina).subscribe((resp: any) => {
      // console.log(resp);
      let INDEX = this.nominasList.findIndex((item: any) => item.id_recibo_nomina == this.nomina_selected.id_recibo_nomina);
      if (INDEX != -1) {
        this.nominasList.splice(INDEX, 1);
        $('#delete_nomina').hide();
        $("#delete_nomina").removeClass("show");
        $(".modal-backdrop").remove();
        $("body").removeClass();
        $("body").removeAttr("style");

        this.nomina_selected = null;
      }
    });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  public searchData(value: any): void {
    this.dataSource.filter = value.trim().toLowerCase();
    this.nominasList = this.dataSource.filteredData;
  }

  public sortData(sort: any) {
    const data = this.nominasList.slice();

    if (!sort.active || sort.direction === '') {
      this.nominasList = data;
    } else {
      this.nominasList = data.sort((a: any, b: any) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const aValue = (a as any)[sort.active];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const bValue = (b as any)[sort.active];
        return (aValue < bValue ? -1 : 1) * (sort.direction === 'asc' ? 1 : -1);
      });
    }
  }

  public getMoreData(event: string): void {
    if (event == 'next') {
      this.currentPage++;
      this.pageIndex = this.currentPage - 1;
      this.limit += this.pageSize;
      this.skip = this.pageSize * this.pageIndex;
      this.getTableDataGeneral();
    } else if (event == 'previous') {
      this.currentPage--;
      this.pageIndex = this.currentPage - 1;
      this.limit -= this.pageSize;
      this.skip = this.pageSize * this.pageIndex;
      this.getTableDataGeneral();
    }
  }

  public moveToPage(pageNumber: number): void {
    this.currentPage = pageNumber;
    this.skip = this.pageSelection[pageNumber - 1].skip;
    this.limit = this.pageSelection[pageNumber - 1].limit;
    if (pageNumber > this.currentPage) {
      this.pageIndex = pageNumber - 1;
    } else if (pageNumber < this.currentPage) {
      this.pageIndex = pageNumber + 1;
    }
    this.getTableDataGeneral();
  }

  public PageSize(): void {
    this.pageSelection = [];
    this.limit = this.pageSize;
    this.skip = 0;
    this.currentPage = 1;
    this.searchDataValue = '';
    this.getTableDataGeneral();
  }

  private calculateTotalPages(totalData: number, pageSize: number): void {
    this.pageNumberArray = [];
    this.totalPages = totalData / pageSize;
    if (this.totalPages % 1 != 0) {
      this.totalPages = Math.trunc(this.totalPages + 1);
    }
    /* eslint no-var: off */
    for (var i = 1; i <= this.totalPages; i++) {
      const limit = pageSize * i;
      const skip = limit - pageSize;
      this.pageNumberArray.push(i);
      this.pageSelection.push({ skip: skip, limit: limit });
    }
  }
}
