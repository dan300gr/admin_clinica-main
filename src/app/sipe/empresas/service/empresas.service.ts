import { HttpClient, HttpHandler, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { URL_SERVICIOS } from 'src/app/config/config';
import { AuthService } from 'src/app/shared/auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class EmpresasService {

  constructor(
    public http: HttpClient,
    public authService: AuthService
  ) { }

  listEmpresas(){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authService.token});
    let URL = URL_SERVICIOS+"/empresas";
    return this.http.get(URL,{headers: headers});
  }

  showEmpresas(empresa_id:string){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authService.token});
    let URL = URL_SERVICIOS+"/empresas/"+empresa_id;
    return this.http.get(URL,{headers: headers});
  }

  storeEmpresa(data:any){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authService.token});
    let URL = URL_SERVICIOS+"/empresas";
    return this.http.post(URL,data,{headers: headers});
  }

  editEmpresa(data:any,id_empresa:any){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authService.token});
    let URL = URL_SERVICIOS+"/empresas/"+id_empresa;
    return this.http.post(URL,data,{headers: headers});
  }

  deleteEmpresa(id_empresa:string){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authService.token});
    let URL = URL_SERVICIOS+"/empresas/"+id_empresa;
    return this.http.delete(URL,{headers: headers});
  }

}
