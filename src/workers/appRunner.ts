import { expose } from "threads";
import { App } from "../app/app";

expose(function run(options:Record<string,any>, threadNumber:number) {
  let app = new App(options);
  app.connect(options.login, options.password).then(status=>{
    
    app.start();

    console.log({'thread':threadNumber, status:'started', ts:Date()});

    setTimeout(()=>{
        app.stop();
        console.log({'thread':threadNumber, status:'stopped', ts:Date()});
    }, 60000 * options.period);
  }).catch(err=>{
      return(err);
  });
})