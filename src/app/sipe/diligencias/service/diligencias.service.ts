import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { URL_SERVICIOS } from 'src/app/config/config';
import { AuthService } from 'src/app/shared/auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class DiligenciasService {

  constructor(
    public http: HttpClient,
    public authservice: AuthService
  ) { }
  listDiligencia() {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportediligencia";
    return this.http.get(URL, { headers: headers });
  }

  listDiligenciaCommon(id_usuario: string){
    let headers = new HttpHeaders({'Authorization': 'Bearer '+this.authservice.token});
    let URL = URL_SERVICIOS+"/reportediligencia/byCommonId/" + id_usuario;
    return this.http.get(URL,{headers: headers});
  }
  
  listConfig() {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportediligencia/config";
    return this.http.get(URL, { headers: headers });
  }

  showDiligencia(diligencia_id: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportediligencia/" + diligencia_id;
    return this.http.get(URL, { headers: headers });
  }

  storeDiligencia(data: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportediligencia";
    return this.http.post(URL, data, { headers: headers });
  }

  editDiligencia(data: any, diligencia_id: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportediligencia/" + diligencia_id;
    return this.http.post(URL, data, { headers: headers });
  }

  deleteDiligencia(diligencia_id: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportediligencia/" + diligencia_id;
    return this.http.delete(URL, { headers: headers });
  }
}

