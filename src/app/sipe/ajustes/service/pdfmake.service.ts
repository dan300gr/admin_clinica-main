import { Injectable } from '@angular/core';
import * as pdfMake from "pdfmake/build/pdfmake";
import * as pdfFonts from "pdfmake/build/vfs_fonts";

@Injectable({
  providedIn: 'root'
})
export class PdfmakeService {
  constructor(
  ) { 

  }
  generarPDF(data: any) {
    const docDefinition: any = {
      content: [
        { text: data.titulo, style: 'header' },
        { text: data.descripcion, margin: [0, 10, 0, 10] },
        { ul: data.elementos } // lista
      ],
      styles: {
        header: { fontSize: 18, bold: true }
      }
    };
    pdfMake.createPdf(docDefinition).download('modal.pdf');
  }

}
