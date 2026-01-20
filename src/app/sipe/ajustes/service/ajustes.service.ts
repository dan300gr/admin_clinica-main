import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { URL_SERVICIOS } from 'src/app/config/config';
import { AuthService } from 'src/app/shared/auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AjustesService {

  constructor(
    public http: HttpClient,
    public authservice: AuthService
  ) { }
  listAjustes() {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/ajustes";
    return this.http.get(URL, { headers: headers });
  }

  showAjustes(ajustes_id: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/ajustes/" + ajustes_id;
    return this.http.get(URL, { headers: headers });
  }

  storeAjustes(data: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/ajustes";
    return this.http.post(URL, data, { headers: headers });
  }
  
  editAjustes(data: any, id: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/ajustes/" + id;
    return this.http.post(URL, data, { headers: headers });
  }

}
