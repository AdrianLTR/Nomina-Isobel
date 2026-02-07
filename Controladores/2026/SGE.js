
app.config(function ($routeProvider) {

    $routeProvider
        .when("/dashboard", { templateUrl: "paginas/menu/dashboard.html", controller: "DashBoard", permiso: '' })

       .when("/Registro.Empleados", { templateUrl: "View/empleado/Registro.Empleados.html", controller: "Registro.Empleados", permiso: 'MN.RH.Maestros.Empleados' })


    function MyCtrl($scope, myHttpResponse) { /* controller logic */ }
    MyCtrl.resolve = {
        myHttpResponse: function ($http) {
            return $http({ method: 'GET', url: 'http://example.com' })
                .success(function (data, status) { })
                .error(function (data, status) { });
        }
    };
});

 // Aqui debajo van los metodos y propiedades que son propios de la APP
var ThisApp = {
      
     codigo_sistema: 'SGE',
     Home: '/dashboard',
     OnConnect: function () {
         this.LoadEmpresas();
         this.PeriodoPago();
       
         this.LoadListaEmpleados();
         this.Activos(  function (x) {
             if (x.success) {

                  
                 ThisServices.Service.Execute({
                     controller: 'Empleados',
                     parametros: { Value: 0 },
                     callback: function (response) {
                         if (response.success) {

                             var myObject = eval(response.data)
                              ThisServices.Service.ThisApp.EmpleadosSeleccionados = myObject;

                         }





                     }


                 })



                
                           
             }
         }
 
         );
         //this.LoadEmpleadosSeleccionados();
          
     },

    Codigo_Lista: 1,
    Empleados: [],
  
    ListaEmpleados: [],
    ListaSelected: [],
    CargarEmpleados: function () {
        this.LoadEmpleadosSeleccionados();
          
    },
    Supervisor: {},
    EmpleadosSeleccionados: [],
    Empresas: [],
    Departamentos: [],
    Puestos: [],
    TiposEmpleados: [],
    FiltroGrupoEmpleados: [],
    
    Count: 0,
    Id: 1,
    Datos: {},

    PeriodosPago: {
        Tipos: [],
        Periodos: [],
        Semanas: [] 
    }
     //**************** Evento Generado cuando la aplicacion inicia o el usuario es Re-Logueado *******************//
  
    // *-----------------A PARTIR DE AQUI LAS FUNCIONES ESPECIFICA DE C/APP-----------------------*
    , LoadEmpresas: function () {

     

        this.Execute({
            controller: 'LlenarCombos',
            parametros: { Value: 'FILTRO' },


            callback: function (response) {
                if (response.success) {
                    var dominios
                  
                    ThisServices.Service.ThisApp.FiltroGrupoEmpleados = eval(response.data)
                  
                    ThisServices.Service.ThisApp.Empresas = ThisServices.Service.ThisApp.FiltroGrupoEmpleados.filter(function (item) {

                        return (item.tipo === 'empresa');

                    })


                    ThisServices.Service.ThisApp.Departamentos = ThisServices.Service.ThisApp.FiltroGrupoEmpleados.filter(function (item) {

                        return (item.tipo === 'departamento');

                    })

                    ThisServices.Service.ThisApp.Puestos = ThisServices.Service.ThisApp.FiltroGrupoEmpleados.filter(function (item) {

                        return (item.tipo === 'ocupacion');

                    })

                    ThisServices.Service.ThisApp.TiposEmpleados = ThisServices.Service.ThisApp.FiltroGrupoEmpleados.filter(function (item) {

                        return (item.tipo === 'tipo');

                    })










                }

            }
        });
        this.Execute({

            controller: 'Supervisores',
            parametros: {},
            callback: function (response) {
                if (response.success) {
                    if (response.success) {
                        this.ThisApp.Supervisor.lista = eval(response.data)
                        this.ThisApp.Supervisor.seleccionado = this.ThisApp.Supervisor.lista[0]
                         

                    }


                }

            }
        });

    }
, PeriodoPago: function () {
     
    this.Execute({
        controller: 'LlenarCombos',
        parametros: { Value: 'TIPOPAGOS' },
        callback: function (response) {
            if (response.success) {
                ThisServices.Service.ThisApp.PeriodosPago.Tipos = eval(response.data)
              
            }

        }
    });
   this.Execute({
        controller: 'LlenarCombos',
        parametros: { Value: 'PERIODOS' },
        callback: function (response) {
            if (response.success) {
                ThisServices.Service.ThisApp.PeriodosPago.Periodos = eval(response.data)
             

            }

        }
    });
    this.Execute({
        controller: 'ListaSemanas',
        parametros: {},
        callback: function (response) {
            if (response.success) {
                ThisServices.Service.ThisApp.PeriodosPago.Semanas = eval(response.data)

                 

            }

        }
    });
     

}


, LoadEmpleados: function (codigo_lista, callback) {
    respuesta = { success: false, message: '' };

    this.Codigo_Lista = codigo_lista
    
    //Value es un valor adicional a session id

    this.Execute({
        controller: 'Empleados',
        parametros: { Value: this.Codigo_Lista },
        callback: function (response) {
            if (response.success) {
                var myObject = eval(response.data)
                var Records = myObject.length;
                ThisServices.Service.ThisApp.Count = Records;
                ThisServices.Service.ThisApp.Empleados = myObject;
                respuesta = { success: true, message: '' };
                //Asigno el primer empleado
                 
                var Empleado = myObject.filter(function (item) {

                    return (item.id === 1);
                })[0]

                callback(respuesta)

            }
            else {
                respuesta = { success: false, message: response.message };
                callback(respuesta)
            }




        }


    })


}

, LoadListaEmpleados: function () {

    this.Execute({
        controller: 'ListaEmpleados',
        parametros: {},
        callback: function (response) {
            if (response.success) {
                
                var Obj = eval(response.data);
                ThisServices.Service.ThisApp.ListaEmpleados = Obj;
                ThisServices.Service.ThisApp.ListaSelected = Obj.filter(function (item) {
                    return (item.codigo_lista === 1);
                })[0];

                ThisServices.Service.ThisApp.LoadEmpleados(ThisServices.Service.ThisApp.ListaSelected.codigo_lista, function () {

                  //  console.log(ThisServices.Service.ThisApp.Empleados);
                });



            }
            else {
                Notification.error(response.data.mensaje)
            }




        }


    })



}


, LoadEmpleadosSeleccionados: function () {
    respuesta = { success: false, message: '' };
     
    //Value es un valor adicional a session id
   
    this.Execute({
        controller: 'Empleados',
        parametros: { Value: 0 },
        callback: function (response) {
            if (response.success) {
                
                var myObject = eval(response.data)
              
                
                ThisServices.Service.ThisApp.EmpleadosSeleccionados = myObject;
                 

            }
            




        }


    })


    }
    , Activos: function (Ret) {

        var ret = Ret 
        respuesta = { success: false};
    this.Execute({
        controller: 'EstablecerFiltro',
        parametros: {
            Datos: { BasadoEnLista: 'S', codigo_lista:1 }, Json: {} },
        callback: function (response) {
            if (response.success) {
                respuesta.success = true;
                ret(respuesta);

            

               

               

            }

        }
    });

}

};