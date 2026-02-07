


app.controller('encabezado.mes', function ($scope, $location, $http, $window, Server, $filter, ngDialog, Notification, $timeout, $controller) {

    $scope.ano_selected = new Date().getFullYear();
    $scope.mes_selected = new Date().getMonth() + 1;
    $scope.codigo_supervisor = 0
    $scope.solosupervisados = 'N';
    $scope.asistencia = []


    $scope.click = function (mes) {

    }
    $scope.ClickedMes = function (mes) {

        $scope.mes_selected = mes.Mes
        $scope.BuscarDatos();
    }
    $scope.ClickedAno = function (ano) {

        $scope.ano_selected = ano
        $scope.BuscarDatos();
    }


    $scope.ClickedSupervisor = function (supervisor) {

        $scope.codigo_supervisor = supervisor.codigo_supervisor
        $scope.BuscarDatos();
    }

});



/* Esta diectiva devuelve un Template, con los meses y la opcion de Todos
               <alcombomes class="panel-body col-md-2" caption="Mes Nuevo"  al-models="mes_selected" alclick="ClickedMes(mes)"></alcombomes>
*/
app.directive('alcombomesfull', function ($parse) {
    function getMeses() {
        var Meses = [{
            Mes: 0,
            Descripcion: "<Todos>"
        }, {
            Mes: 1,
            Descripcion: "Enero"
        },
        {
            Mes: 2,
            Descripcion: "Febrero"
        }
            ,
        {
            Mes: 3,
            Descripcion: "Marzo"
        },
        {
            Mes: 4,
            Descripcion: "Abril"
        },
        {
            Mes: 5,
            Descripcion: "Mayo"
        },
        {
            Mes: 6,
            Descripcion: "Junio"
        },
        {
            Mes: 7,
            Descripcion: "Julio"
        },
        {
            Mes: 8,
            Descripcion: "Agosto"
        },
        {
            Mes: 9,
            Descripcion: "Septiembre"
        },
        {
            Mes: 10,
            Descripcion: "Octubre"
        },
        {
            Mes: 11,
            Descripcion: "Noviembre"
        },
        {
            Mes: 12,
            Descripcion: "Diciembre"
        }
        ]
        return Meses
    }



    return {
        restrict: 'E',
        replace: true,
        scope: {
            almodel: '=',
            alclick: '&'
        },
        link: function (scope, element, attrs, $parse) {
            var currentMes = new Date().getMonth();
            scope.click = function () {
                scope.alclick({ mes: scope.almodel });
            }
            scope.meses = getMeses();
            /*      Selecciono el año actual       */

            scope.almodel = scope.meses[currentMes];
            scope.caption = attrs.caption;

        },


        template: '<div class="input-group"><spanAp class="input-group-addon  MyAlingL Caption">{{caption}}</spanAp><select  class="form-control input-sm" ng-change="click()"  id="CboMes" name="CboMes"  ng-model="almodel" ng-options="mes as mes.Descripcion for mes in  meses"> ></select></div></div>'



    };
});

app.controller('DashBoard', function ($scope, $location, $http, $window, Server, $filter, ngDialog, Notification, $location, $timeout, $rootScope, $controller) {

    // ------- Estado/UI -------
    $scope.loading = false;
    $scope.error = null;
    $scope.VerVentana = 0;

    // ------- Datos -------
    $scope.TotalEmpleados = 0;
    $scope.PorDepartamento = [];
    $scope.PorEmpresa = [];

    // ------- Accesos Directos -------
    $scope.AccesosDirectos = [
        { titulo: 'Registro Empleados', icono: 'fa-users', color: 'bg-aqua', link: '/Registro.Empleados' },
        { titulo: 'Vacaciones', icono: 'fa-plane', color: 'bg-green', link: '/Vacaciones' }, // Ajustar links según rutas reales
        { titulo: 'Amonestaciones', icono: 'fa-gavel', color: 'bg-red', link: '/Amonestaciones' },
        { titulo: 'Evaluaciones', icono: 'fa-check-square-o', color: 'bg-yellow', link: '/Evaluaciones' }
    ];

    $scope.Navegar = function (link) {
        $location.path(link);
    };

    $scope.fechaActual = new Date();
    $scope.NuevosIngresos = 0;
    $scope.DepartamentosActivos = 0;

    // ------- Logica de Negocio -------
    function CalcularEstadisticas(empleados) {
        if (!empleados) return;

        $scope.TotalEmpleados = empleados.length;

        // Nuevos Ingresos (Mes Actual)
        var now = new Date();
        var currentMonth = now.getMonth();
        var currentYear = now.getFullYear();

        $scope.NuevosIngresos = empleados.filter(function (e) {
            if (!e.fecha_ingreso) return false;
            // Asumiendo formato YYYY-MM-DD o Date object
            var d = new Date(e.fecha_ingreso);
            return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
        }).length;


        // Agrupar por Departamento
        var depts = {};
        empleados.forEach(function (e) {
            var d = e.departamento || 'Sin Departamento';
            if (!depts[d]) depts[d] = 0;
            depts[d]++;
        });

        $scope.DepartamentosActivos = Object.keys(depts).length;

        $scope.PorDepartamento = Object.keys(depts).map(function (k) {
            return { nombre: k, cantidad: depts[k] };
        }).sort(function (a, b) { return b.cantidad - a.cantidad; });

        // Agrupar por Empresa
        var empresas = {};
        empleados.forEach(function (e) {
            var emp = e.empresa || 'Sin Empresa';
            if (!empresas[emp]) empresas[emp] = 0;
            empresas[emp]++;
        });

        $scope.PorEmpresa = Object.keys(empresas).map(function (k) {
            return { nombre: k, cantidad: empresas[k] };
        }).sort(function (a, b) { return b.cantidad - a.cantidad; });
    }

    $scope.BuscarDatosReales = function () {
        $scope.loading = true;
        Server.Execute({
            controller: 'nmis/ListaEmpleados', // Endpoint real
            parametros: { Datos: { estatus: 1 } }, // 1 = Activos
            callback: function (response) {
                $scope.loading = false;
                if (response && response.data && response.data.tabla_a) {
                    var arr = eval(response.data.tabla_a) || [];
                    CalcularEstadisticas(arr);
                } else {
                    // Fallback si falla la carga o structure diferente
                    CalcularEstadisticas(Server.ThisApp.EmpleadosSeleccionados || []);
                }
            }
        });
    };

    // Suscríbete al evento de cambio de filtro para recalcular
    var off = $scope.$on('empleadoFiltro.changed', function (evt, payload) {
        // En un dashboard real, quizás queramos ignorar el filtro local y mostrar globales
        // o re-aplicar. Por ahora, recargamos los globales.
        $scope.BuscarDatosReales();
    });

    // Carga Inicial
    $scope.init = function () {
        $scope.BuscarDatosReales();
    };

    $scope.init();
});

