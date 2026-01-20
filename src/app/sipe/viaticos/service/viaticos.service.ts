import { Injectable } from '@angular/core';
import { URL_SERVICIOS } from 'src/app/config/config';
import { AuthService } from 'src/app/shared/auth/auth.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ViaticosService {

  constructor(
    public http: HttpClient,
    public authservice: AuthService
  ) { }

  listViatico() {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportegasto";
    return this.http.get(URL, { headers: headers });
  }

  listViaticoCommon(id_usuario: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportegasto/byCommonId/" + id_usuario;
    return this.http.get(URL, { headers: headers });
  }

  listConfig(valor: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportegasto/config/" + valor;
    return this.http.get(URL, { headers: headers });
  }

  showViatico(viatico_id: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportegasto/" + viatico_id;
    return this.http.get(URL, { headers: headers });
  }

  storeViatico(data: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportegasto";
    return this.http.post(URL, data, { headers: headers });
  }

  editViatico(data: any, viatico_id: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportegasto/" + viatico_id;
    return this.http.post(URL, data, { headers: headers });
  }

  deleteViatico(viatico_id: string) {
    console.log(viatico_id);
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportegasto/" + viatico_id;
    return this.http.delete(URL, { headers: headers });
  }

  // COMPROBANTES DE TICKETS

  storeComprobante(data: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportegasto/anidarcomprobante";
    return this.http.post(URL, data, { headers: headers });
  }

  deleteComprobante(comprobante_id: string) {
    console.log(comprobante_id);
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportegasto/anidarcomprobante/" + comprobante_id;
    return this.http.delete(URL, { headers: headers });
  }
}
