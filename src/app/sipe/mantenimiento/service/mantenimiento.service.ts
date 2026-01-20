import { Injectable } from '@angular/core';
import { URL_SERVICIOS } from 'src/app/config/config';
import { AuthService } from 'src/app/shared/auth/auth.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class MantenimientoService {

  constructor(
    public http: HttpClient,
    public authservice: AuthService
  ) { }

  listMantenimiento(){
    let headers = new HttpHeaders({'Authorization': 'Bearer '+this.authservice.token});
    let URL = URL_SERVICIOS+"/reportesistemas";
    return this.http.get(URL,{headers: headers});
  }

    listMantenimientoCommon(id_usuario: string){
      let headers = new HttpHeaders({'Authorization': 'Bearer '+this.authservice.token});
      let URL = URL_SERVICIOS+"/reportesistemas/byCommonId/" + id_usuario;
      return this.http.get(URL,{headers: headers});
    }

  showMantenimiento(mantenimiento_id:string){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    let URL = URL_SERVICIOS+"/reportesistemas/"+mantenimiento_id;
    return this.http.get(URL,{headers: headers});
  }

  storeMantenimiento(data:any){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    let URL = URL_SERVICIOS+"/reportesistemas";
    return this.http.post(URL,data,{headers: headers});
  }

  editMantenimiento(data:any,mantenimiento_id:any){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    let URL = URL_SERVICIOS+"/reportesistemas/"+mantenimiento_id;
    return this.http.post(URL,data,{headers: headers});
  }

  deleteMantenimiento(mantenimiento_id:string){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    let URL = URL_SERVICIOS+"/reportesistemas/"+mantenimiento_id;
    return this.http.delete(URL,{headers: headers});
  }


}
