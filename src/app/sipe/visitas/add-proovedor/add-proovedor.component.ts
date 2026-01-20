import { Component } from '@angular/core';
import { VisitasService } from '../service/visitas.service';

import { MatTableDataSource } from '@angular/material/table';

declare var $: any;
@Component({
  selector: 'app-add-proovedor',
  templateUrl: './add-proovedor.component.html',
  styleUrls: ['./add-proovedor.component.scss']
})
export class AddProovedorComponent {


  public giro_proveedor: string = "";
  public telefono_proveedor: string = "";
  public observaciones_proveedor: string = "";

  valid_form: boolean = false;
  valid_form_success: boolean = false;
  text_validation: any = null;

  public selectedValue !: string;


  constructor(
    public VisitaService: VisitasService,
  ) {

  }

  ngOnInit(): void {
    this.getTableData();
  }

  save() {

    this.valid_form = false;
    if (!this.giro_proveedor || !this.telefono_proveedor) {
      this.valid_form = true;
      return;
    }

    let formdata = new FormData();
    formdata.append("giro_proveedor", this.giro_proveedor);
    formdata.append("telefono_proveedor", this.telefono_proveedor);
    formdata.append("observaciones_proveedor", this.observaciones_proveedor);

    this.valid_form_success = false;
    this.text_validation = null;
    this.VisitaService.storeProovedor(formdata).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.text_validation = resp.message_text;
      }
      this.valid_form_success = true;
      this.giro_proveedor = "";
      this.telefono_proveedor = "";
      this.observaciones_proveedor = "";

    });

  }


  disabled() {
    this.valid_form = false;
    this.valid_form_success = false;
    this.text_validation = null;
  }


  // ------------------------- TABLA DE Ver proovedores
  public proveedor_id_List: any = [];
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

  public proveedor_generals: any = [];
  public proveedor_selected: any;

  private getTableData(): void {
    this.proveedor_id_List = [];
    this.serialNumberArray = [];

    this.VisitaService.listProovedor().subscribe((resp: any) => {


      console.log(resp.proveedores.data);
      // console.log();

      this.totalData = resp.proveedores.data.length;
      this.proveedor_generals = resp.proveedores.data;
      this.getTableDataGeneral();

      this.dataSource = new MatTableDataSource<any>(this.proveedor_id_List);
      this.calculateTotalPages(this.totalData, this.pageSize);
    })
  }

  getTableDataGeneral() {
    this.proveedor_id_List = [];
    this.serialNumberArray = [];
    this.proveedor_generals.map((res: any, index: number) => {
      const serialNumber = index + 1;
      if (index >= this.skip && serialNumber <= this.limit) {

        this.proveedor_id_List.push(res);
        this.serialNumberArray.push(serialNumber);
      }
    });
  };

  selectRol(rol: any) {
    this.proveedor_selected = rol;
  }

  deleteProovedor(){
    this.VisitaService.deleteProovedor(this.proveedor_selected.id_proveedor).subscribe((resp: any) => {
      console.log(resp);
      let INDEX = this.proveedor_id_List.findIndex((item: any) => item.id_proveedor == this.proveedor_selected.id_proveedor);
      if (INDEX != -1) {
        this.proveedor_id_List.splice(INDEX, 1);
        $('#delete_proovedor').hide();
        $("#delete_proovedor").removeClass("show");
        $(".modal-backdrop").remove();
        $("body").removeClass();
        $("body").removeAttr("style");

        this.proveedor_selected = null;
      }
    });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  public searchData(value: any): void {
    this.dataSource.filter = value.trim().toLowerCase();
    this.proveedor_id_List = this.dataSource.filteredData;
  }

  public sortData(sort: any) {
    const data = this.proveedor_id_List.slice();

    if (!sort.active || sort.direction === '') {
      this.proveedor_id_List = data;
    } else {
      this.proveedor_id_List = data.sort((a: any, b: any) => {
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
