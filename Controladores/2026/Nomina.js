app.controller('Registro.Empleados', function ($scope, $rootScope, $http, $window, $timeout, Server, ngDialog, Notification) {
    //$controller('Parent.Fecha', { $scope: $scope });

    // =========================
    // Estado base / UI
    // =========================
    $scope.titulo = 'Registros de Colaboradores';
    $scope.VerVentana = 0;                 // 0: lista | 1: edición
    $scope.order = 'nombres';
    $scope.reverse = false;

    // Lista + filtro estilo "Expedientes"
    $scope.TextBuscar = '';
    $scope.Registros_original = [];
    $scope.Registros = [];

    // Edición
    $scope.Record = {};
    $scope.PermitirEditarBasicos = false;

    // Combos
    $scope.empresas = [];
    $scope.departamentos = [];
    $scope.supervisores = [];
    $scope.turnos = [];
    $scope.EmpresaSelected = null;
    $scope.DepartamentoSelected = null;

    function nuevaFechaYYYYMMDD() {
        var d = new Date();
        var mm = (d.getMonth() + 1); if (mm < 10) mm = '0' + mm;
        var dd = d.getDate(); if (dd < 10) dd = '0' + dd;
        return d.getFullYear() + '-' + mm + '-' + dd;
    }



    function NewRecord() {
        return {
            codigo_empleado: 0,
            nombres: '',
            apellidos: '',
            sexo: 'M',
            fecha_nacimiento: '',
            fecha_ingreso: nuevaFechaYYYYMMDD(),
            cedula: '',
            direccion: '',
            telefono: '',

            codigo_empresa: null, empresa: '',
            codigo_departamento: null, departamento: '',
            codigo_supervisor: null, supervisor: '',
            codigo_turno: null, turno: '',
            ocupacion: '',
            esfijo: 1,

            banco: '',
            cuentabancaria: '',
            salariobase: 0,

            debe_ponchar: 'S',
            huella_registrada: 'N',
            tipo_acceso_reloj: 0,  // 0 usuario, 1 admin
            estatus: 'A',
            modificado: 1
        };
    }


    $scope.StrDMY_ToDate = function (str) {

        if (!str) return null;

        var m = moment(str, "DD-MM-YYYY", true); // estricto

        if (!m.isValid()) return null;

        // devolver Date limpio sin hora
        return new Date(m.year(), m.month(), m.date());
    };

    // =========================
    // Acciones Lista
    // =========================
    $scope.BtnRefreshRecord = function (estatus) {
        estatus = 1  //Temporalmente
        $scope.titulo = 'Registros de Colaboradores';
        Server.Execute({
            controller: 'nmis/ListaEmpleados', // POST  api/nmis/GuardarEmpleado
            parametros: { Datos: { estatus: estatus || -1 } },
            callback: function (response) {
                if (response && response.success) {
                    var arr = eval(response.data && response.data.tabla_a) || [];
                    angular.forEach(arr, function (x) {

                        // convertir string → Date
                        x.fecha_ingreso = $scope.StrDMY_ToDate(x.fecha_ingreso);
                        x.fecha_nacimiento = $scope.StrDMY_ToDate(x.fecha_nacimiento);

                    });
                    $scope.Registros_original = arr;
                    $scope.Registros = arr.slice(0);
                } else {
                    Notification.error('Error cargando empleados');
                }
            }
        });
    };

    $scope.VerEmpleado = function (x) {
        $scope.Record = angular.copy(x);
        $scope.PermitirEditarBasicos = false;
        $scope.VerVentana = 1;
        $scope.titulo = 'Edición de Empleado';

        setCombosFromRecord($scope.Record);
        $scope.ReloadZonas();
    };

    $scope.BtnNewRecord = function () {
        $scope.Record = NewRecord();
        $scope.PermitirEditarBasicos = true; // nuevo: habilitar edición básica
        $scope.VerVentana = 1;
        $scope.titulo = 'Nuevo Empleado';

        // Asegura tener combos
        setFirstCombosIfEmpty();
        $scope.ReloadZonas();
    };

    $scope.atras = function () {
        $scope.VerVentana = 0;
        $scope.titulo = 'Registros de Colaboradores';
    };

    // =========================
    // Guardado
    // =========================
    function SaveRecord(rec, done) {
        // Refuerza mapeo de combos (por si el HTML no disparó ng-change)


        $scope.DateToDMY = function (d) {

            if (!d) return "";

            d = new Date(d);

            var dd = ('0' + d.getDate()).slice(-2);
            var mm = ('0' + (d.getMonth() + 1)).slice(-2);
            var yyyy = d.getFullYear();

            return dd + "-" + mm + "-" + yyyy;
        };

        var datos = angular.copy($scope.Record);

        // convertir fechas a dd-mm-yyyy
        datos.fecha_ingreso = $scope.DateToDMY(datos.fecha_ingreso);
        datos.fecha_nacimiento = $scope.DateToDMY(datos.fecha_nacimiento)



        console.log('record es:', datos);
        Server.Execute({
            controller: 'nmis/GuardarEmpleado', // POST  api/nmis/GuardarEmpleado
            parametros: {
                Datos: datos
            },
            callback: function (resp) {

                if (resp && resp.success) {

                    $scope.VerVentana = 0
                    $scope.BtnRefreshRecord();

                }

                if (!resp || !resp.success) {
                    Notification.error('No se pudo guardar el empleado');
                    if (done) done(null);
                    return;
                }
                // intenta recuperar id asignado por el backend si es nuevo
                var idNuevo =
                    (resp.data && (resp.data || resp.data.id)) ||
                    rec.codigo_empleado || null;

                if (idNuevo && !rec.codigo_empleado) rec.codigo_empleado = idNuevo;

                Notification.success('Guardado correctamente');
                if (done) done(idNuevo);
            }
        });
    }

    $scope.BtnUpdateRecord = function () {
        // 1) guarda empleado
        SaveRecord($scope.Record, function (idEmpleado) {

            (idEmpleado, function () {
                // 3) volver y refrescar lista
                $scope.VerVentana = 0;
                $timeout(function () { $scope.BtnRefreshRecord(1); }, 1);
            });
        });
    };


    // =========================
    // Init se ejecuta cuando entra
    // =========================
    function ini() {
        $scope.VerVentana = 0;
        $scope.titulo = 'Registros de Colaboradores';

        $scope.BtnRefreshRecord(1);
    }
    ini();
});
