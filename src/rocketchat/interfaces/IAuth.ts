export interface IAuthData{
    status: string;
    data: {
        authToken: string;
        userId: string;
    }
}

export interface ILogin{
    username:string;
    password:string;
}