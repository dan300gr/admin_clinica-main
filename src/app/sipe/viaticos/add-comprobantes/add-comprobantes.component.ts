import { Component, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ViaticosService } from '../service/viaticos.service';
import { ModalImagenComponent } from '../../../shared/modal-imagen/modal-imagen.component';


@Component({
  selector: 'app-add-comprobantes',
  templateUrl: './add-comprobantes.component.html',
  styleUrls: ['./add-comprobantes.component.scss']
})
export class AddComprobantesComponent {

  @ViewChild('modalImagen') modalImagen!: ModalImagenComponent;
  abrirModalImagen(imagen: string) {
    this.modalImagen.abrirModal(imagen);
  }

  id_reporte_gasto: any = 0;
  reporte_gasto: any = null;

  id_rol_reporte: any = null;
  nameuser: string = "";
  email: string = "";
  tipo_gasto: string = "";
  importe_solicitado: string = "";
  concepto_gasto: string = "";
  status_report: string = "";
  fotouser: string = "";


  metodo_pago: string = "";
  total: any = null;
  descripcion: string = "";
  url_archivo: any = null;

  suma: number = 0;
  pdfUrl: string | null = null;
  public archivo_comprobante: any;

  text_validation_success: any = null;
  text_validation: any = null;

  items: any[] = [
    { id_comprobante: null, imagen: null, preview: null, descripcion: '', total: null, formaPago: '', valid_form: null, valid_form_success: null, registrado: null }
  ];

  constructor(
    public gastoservices: ViaticosService,
    public activedRoute: ActivatedRoute,
  ) {

  }

  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    this.activedRoute.params.subscribe((resp: any) => {
      // console.log(resp.id);
      this.id_reporte_gasto = resp.id;
    });

    this.showgasto();
  }

  showgasto() {

    this.gastoservices.showViatico(this.id_reporte_gasto).subscribe((resp: any) => {
      console.log(resp);
      this.id_rol_reporte = resp.reporte.id_rol_reporte;
      this.nameuser = resp.reporte.nameuser;
      this.email = resp.reporte.email;
      this.tipo_gasto = resp.reporte.tipo_gasto;
      this.importe_solicitado = resp.reporte.importe_solicitado;
      this.concepto_gasto = resp.reporte.concepto_gasto;
      this.status_report = resp.reporte.status_report;
      this.fotouser = resp.reporte.fotouser;

      this.items = resp.reporte.comprobantes.map((c: any) => ({
        // imagen: c.url_archivo ?? null,
        descripcion: c.descripcion ?? '',
        total: c.total ?? null,
        formaPago: c.metodo_pago ?? '',
        valid_form: null,
        valid_form_success: null,
        registrado: true,
        preview: c.url_archivo,
        id_comprobante: c.id_comprobante
      }));

      this.agregarItem();
    });


  }

  agregarItem() {
    if (this.items.length < 20) {
      this.items.push({ id_comprobante: null, imagen: null, preview: null, descripcion: '', total: null, formaPago: '', valid_form: null, valid_form_success: null, registrado: null });
    }
  }

  eliminarItem(index: number) {

    if (this.items[index].id_comprobante) {
      this.gastoservices.deleteComprobante(this.items[index].id_comprobante).subscribe((resp: any) => {

        this.items[index].valid_form_success = true;
        this.items.splice(index, 1);
      }, _err => {
        this.items[index].valid_form = "¡Intente más tarde!";
      });
    }
    else {
      this.items.splice(index, 1);
    }
    //  this.items[index].valid_form 
  }

  onFileChange(event: any, index: number) {
    const file = event.target.files[0];
    if (file) {
      this.items[index].imagen = file;

      // Crear vista previa
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.items[index].preview = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  save() {
    let formData = new FormData();


    this.items.forEach((item, index) => {
      let camposllenos = true;
      // formData.append(`imagen${index + 1}`, item.imagen);
      formData.append('id_reportes_gasto', this.id_reporte_gasto);
      formData.append('archivo', item.imagen);
      formData.append('descripcion', item.descripcion);
      formData.append('total', item.total?.toString());
      formData.append('metodo_pago', item.formaPago);

      formData.forEach((value, key) => {//fecha, vacaciones, true
        if (!value) {
          item.valid_form = "Tienes que llenar los campos completamente";
          // break;
          console.log(`${key} está vacío`);
          camposllenos = false;
        }
      });

      if (camposllenos && !item.registrado) {
        console.log("Oprimido");
        this.gastoservices.storeComprobante(formData).subscribe((resp: any) => {
          // console.log(resp);
          if (resp.message == 403) {
            item.valid_form = resp.message_text;
          }
          item.valid_form_success = "Se Guardo con exito el cuarto pdf!";
          item.camposllenos = true;
        });
      }
      formData = new FormData();
    });

    // console.log('Datos listos para enviar:', this.items);

    // Aquí podrías llamar a tu servicio:
    // this.miServicio.subirDatos(formData).subscribe(...)
  }

  disabled(index: any) {
    this.items[index].valid_form = null;
    this.items[index].valid_form_success = null;
  }
}
