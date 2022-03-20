import { AxiosResponse } from "axios";

export class InternetError{
    msg: string;
    status: string;
    data:any;
    
    constructor(msg:string, resp:AxiosResponse){
        this.msg = msg;
        this.status = resp.statusText;
        this.data = resp.data;
    }

}