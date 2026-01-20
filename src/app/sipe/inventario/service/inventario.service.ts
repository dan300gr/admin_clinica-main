import { Injectable } from '@angular/core';
import { URL_SERVICIOS } from 'src/app/config/config';
import { AuthService } from 'src/app/shared/auth/auth.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class InventarioService {

  constructor(
    public http: HttpClient,
    public authservice: AuthService
  ) { }

  listInventario() {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reporteresguardo";
    return this.http.get(URL, { headers: headers });
  }

  listConfig() {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reporteresguardo/config";
    return this.http.get(URL, { headers: headers });
  }

  showInventario(inventario_id: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reporteresguardo/" + inventario_id;
    return this.http.get(URL, { headers: headers });
  }

  storeInventario(data: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reporteresguardo";
    return this.http.post(URL, data, { headers: headers });
  }

  editInventario(data: any, inventario_id: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reporteresguardo/" + inventario_id;
    return this.http.post(URL, data, { headers: headers });
  }

  deleteInventario(inventario_id: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reporteresguardo/" + inventario_id;
    return this.http.delete(URL, { headers: headers });
  }

  //BODEGA *****************

  listBodega() {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/inventariobodega";
    return this.http.get(URL, { headers: headers });
  }

  listConfigBodega() {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/inventariobodega/config";
    return this.http.get(URL, { headers: headers });
  }

  showBodega(bodega_id: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/inventariobodega/" + bodega_id;
    return this.http.get(URL, { headers: headers });
  }

  storeBodega(data: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/inventariobodega";
    return this.http.post(URL, data, { headers: headers });
  }

  editBodega(data: any, bodega_id: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/inventariobodega/" + bodega_id;
    return this.http.post(URL, data, { headers: headers });
  }

  deleteBodega(bodega_id: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/inventariobodega/" + bodega_id;
    return this.http.delete(URL, { headers: headers });
  }
}
