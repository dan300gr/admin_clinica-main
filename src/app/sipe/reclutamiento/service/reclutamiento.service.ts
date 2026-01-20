import { Injectable } from '@angular/core';
import { URL_SERVICIOS } from 'src/app/config/config';
import { AuthService } from 'src/app/shared/auth/auth.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ReclutamientoService {

  constructor(
    public http: HttpClient,
    public authservice: AuthService
  ) { }

  listReclutamiento(){
    let headers = new HttpHeaders({'Authorization': 'Bearer '+this.authservice.token});
    let URL = URL_SERVICIOS+"/reportereclutamiento";
    return this.http.get(URL,{headers: headers});
  }
  listReclutamientoCommon(id_usuario: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reportereclutamiento/byCommonId/" + id_usuario;
    return this.http.get(URL, { headers: headers });
  }
  listConfig(){
    let headers = new HttpHeaders({'Authorization': 'Bearer '+this.authservice.token});
    let URL = URL_SERVICIOS+"/reportereclutamiento/config";
    return this.http.get(URL,{headers: headers});
  }

  showReclutamiento(reclutamiento_id:string){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    let URL = URL_SERVICIOS+"/reportereclutamiento/"+reclutamiento_id;
    return this.http.get(URL,{headers: headers});
  }

  storeReclutamiento(data:any){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    let URL = URL_SERVICIOS+"/reportereclutamiento";
    return this.http.post(URL,data,{headers: headers});
  }

  editReclutamiento(data:any,reclutamiento_id:any){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    let URL = URL_SERVICIOS+"/reportereclutamiento/"+reclutamiento_id;
    return this.http.post(URL,data,{headers: headers});
  }

  deleteReclutamiento(reclutamiento_id:string){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    let URL = URL_SERVICIOS+"/reportereclutamiento/"+reclutamiento_id;
    return this.http.delete(URL,{headers: headers});
  }

}
