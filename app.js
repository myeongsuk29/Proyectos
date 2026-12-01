// Cargar datos desde localStorage o inicializar con datos de ejemplo
let piezas = JSON.parse(localStorage.getItem('kardex_piezas')) || [
    { codigo: 'PZ-001', descripcion: 'Filtro de aceite estándar', stock: 50 },
    { codigo: 'PZ-002', descripcion: 'Pastillas de freno cerámicas', stock: 30 }
];

let movimientos = JSON.parse(localStorage.getItem('kardex_movimientos')) || [
    {
        fecha: '2023-11-01 08:00',
        codigo: 'PZ-001',
        descripcion: 'Filtro de aceite estándar',
        tipo: 'ENTRADA',
        detalle: 'Inventario inicial',
        entrada: 50,
        salida: 0,
        saldo: 50
    },
    {
        fecha: '2023-11-01 08:00',
        codigo: 'PZ-002',
        descripcion: 'Pastillas de freno cerámicas',
        tipo: 'ENTRADA',
        detalle: 'Inventario inicial',
        entrada: 30,
        salida: 0,
        saldo: 30
    }
];

// Referencias al DOM
const formPieza = document.getElementById('form-pieza');
const formMovimiento = document.getElementById('form-movimiento');
const selectPiezaMov = document.getElementById('select-pieza-mov');
const filtroKardex = document.getElementById('filtro-kardex');
const tbodyKardex = document.getElementById('tbody-kardex');
const tbodyInventario = document.getElementById('tbody-inventario');
const inputCantidadMov = document.getElementById('cantidad-mov');
const errorStockMsg = document.getElementById('error-stock');
const btnRegistrarMov = document.getElementById('btn-registrar-mov');
const btnImprimir = document.getElementById('btn-imprimir');
const btnEjecutarCierre = document.getElementById('btn-ejecutar-cierre');

// Guardar en localStorage
function guardarDatos() {
    localStorage.setItem('kardex_piezas', JSON.stringify(piezas));
    localStorage.setItem('kardex_movimientos', JSON.stringify(movimientos));
}

// Actualizar listas desplegables (selects)
function actualizarSelects() {
    const valorActualFiltro = filtroKardex.value;

    selectPiezaMov.innerHTML = '<option value="">-- Seleccione una pieza --</option>';
    filtroKardex.innerHTML = '<option value="TODOS">-- Ver todos los productos --</option>';

    piezas.forEach(p => {
        const opcionMov = document.createElement('option');
        opcionMov.value = p.codigo;
        opcionMov.textContent = `${p.codigo} - ${p.descripcion} (Disp: ${p.stock})`;
        selectPiezaMov.appendChild(opcionMov);

        const opcionFiltro = document.createElement('option');
        opcionFiltro.value = p.codigo;
        opcionFiltro.textContent = `${p.codigo} - ${p.descripcion}`;
        filtroKardex.appendChild(opcionFiltro);
    });

    // Mantener el filtro seleccionado si existe
    if (piezas.some(p => p.codigo === valorActualFiltro)) {
        filtroKardex.value = valorActualFiltro;
    }
}

// Renderizar tablas Kardex e Inventario
function renderizarTablas() {
    // Renderizar Kardex
    tbodyKardex.innerHTML = '';
    const filtro = filtroKardex.value;
    let movimientosFiltrados = movimientos;

    if (filtro !== 'TODOS') {
        movimientosFiltrados = movimientos.filter(m => m.codigo === filtro);
    }

    if (movimientosFiltrados.length === 0) {
        tbodyKardex.innerHTML = '<tr><td colspan="8" style="text-align:center;">No hay movimientos registrados.</td></tr>';
    } else {
        [...movimientosFiltrados].reverse().forEach(m => {
            let badgeClass = 'badge-entrada';
            if (m.tipo === 'SALIDA') badgeClass = 'badge-salida';
            else if (m.tipo.includes('AJUSTE')) badgeClass = 'badge-ajuste';

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${m.fecha}</td>
                <td><strong>${m.codigo}</strong></td>
                <td>${m.descripcion}</td>
                <td><span class="badge ${badgeClass}">${m.tipo}</span></td>
                <td>${m.detalle}</td>
                <td>${m.entrada > 0 ? '+' + m.entrada : '-'}</td>
                <td>${m.salida > 0 ? '-' + m.salida : '-'}</td>
                <td><strong>${m.saldo}</strong></td>
            `;
            tbodyKardex.appendChild(tr);
        });
    }

    // Renderizar Inventario General
    tbodyInventario.innerHTML = '';
    if (piezas.length === 0) {
        tbodyInventario.innerHTML = '<tr><td colspan="3" style="text-align:center;">No hay piezas registradas.</td></tr>';
    } else {
        piezas.forEach(p => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${p.codigo}</strong></td>
                <td>${p.descripcion}</td>
                <td><strong>${p.stock}</strong> unidades</td>
            `;
            tbodyInventario.appendChild(tr);
        });
    }
}

// --- VALIDACIÓN DE ERROR DE STOCK EN TIEMPO REAL ---
inputCantidadMov.addEventListener('input', () => {
    const codigo = selectPiezaMov.value;
    const tipo = document.getElementById('tipo-movimiento').value;
    const cantidad = parseInt(inputCantidadMov.value, 10);
    
    const pieza = piezas.find(p => p.codigo === codigo);

    if (pieza && (tipo === 'SALIDA') && cantidad > pieza.stock) {
        // Mostrar error visual en rojo
        inputCantidadMov.classList.add('input-error');
        errorStockMsg.classList.remove('oculto');
        btnRegistrarMov.classList.add('btn-error');
        btnRegistrarMov.disabled = true;
        btnRegistrarMov.textContent = 'Stock Insuficiente';
    } else {
        // Quitar error visual
        inputCantidadMov.classList.remove('input-error');
        errorStockMsg.classList.add('oculto');
        btnRegistrarMov.classList.remove('btn-error');
        btnRegistrarMov.disabled = false;
        btnRegistrarMov.textContent = 'Registrar Movimiento';
    }
});

// Evento: Resetear validaciones al cambiar pieza o tipo
selectPiezaMov.addEventListener('change', () => inputCantidadMov.dispatchEvent(new Event('input')));
document.getElementById('tipo-movimiento').addEventListener('change', () => inputCantidadMov.dispatchEvent(new Event('input')));

// Evento: Registrar Nueva Pieza
formPieza.addEventListener('submit', (e) => {
    e.preventDefault();

    const codigo = document.getElementById('codigo-pieza').value.trim().toUpperCase();
    const descripcion = document.getElementById('desc-pieza').value.trim();
    const stockInicial = parseInt(document.getElementById('stock-inicial').value, 10) || 0;

    if (piezas.some(p => p.codigo === codigo)) {
        alert(`Ya existe una pieza con el código ${codigo}.`);
        return;
    }

    const nuevaPieza = {
        codigo,
        descripcion,
        stock: stockInicial
    };

    piezas.push(nuevaPieza);

    if (stockInicial > 0) {
        movimientos.push({
            fecha: new Date().toLocaleString('sv-SE'), // Formato YYYY-MM-DD HH:MM
            codigo,
            descripcion,
            tipo: 'ENTRADA',
            detalle: 'Inventario inicial registrado',
            entrada: stockInicial,
            salida: 0,
            saldo: stockInicial
        });
    }

    guardarDatos();
    actualizarSelects();
    renderizarTablas();
    formPieza.reset();
});

// Evento: Registrar Movimiento (Entrada o Salida)
formMovimiento.addEventListener('submit', (e) => {
    e.preventDefault();

    const codigo = selectPiezaMov.value;
    const tipo = document.getElementById('tipo-movimiento').value;
    const cantidad = parseInt(inputCantidadMov.value, 10);
    const detalle = document.getElementById('detalle-mov').value.trim();

    const pieza = piezas.find(p => p.codigo === codigo);
    if (!pieza) return;

    let entrada = 0;
    let salida = 0;

    if (tipo === 'ENTRADA') {
        entrada = cantidad;
        pieza.stock += cantidad;
    } else if (tipo === 'SALIDA') {
        if (cantidad > pieza.stock) {
            // Esta validación ya está cubierta por el evento input, pero es seguridad extra
            alert('Error crítico: Cantidad excede el stock disponible.');
            return;
        }
        salida = cantidad;
        pieza.stock -= cantidad;
    }

    movimientos.push({
        fecha: new Date().toLocaleString('sv-SE'),
        codigo: pieza.codigo,
        descripcion: pieza.descripcion,
        tipo,
        detalle,
        entrada,
        salida,
        saldo: pieza.stock
    });

    guardarDatos();
    actualizarSelects();
    filtroKardex.value = pieza.codigo; // Filtrar automáticamente por la pieza movida
    renderizarTablas();
    formMovimiento.reset();
    inputCantidadMov.dispatchEvent(new Event('input')); // Forzar re-validación post-submit
});

// Evento: Ejecutar Cierre de Inventario (Nuevo apartado 3)
btnEjecutarCierre.addEventListener('click', () => {
    const codigo = selectPiezaMov.value;
    const conteoFisico = parseInt(document.getElementById('conteo-fisico').value, 10);

    const pieza = piezas.find(p => p.codigo === codigo);

    if (!pieza) {
        alert('Por favor, seleccione una pieza en la sección 2 para ejecutar el inventario anual.');
        return;
    }

    if (isNaN(conteoFisico) || conteoFisico < 0) {
        alert('Por favor, ingrese una cantidad física válida (número mayor o igual a 0).');
        return;
    }

    const confirmacion = confirm(`Está a punto de ajustar el inventario de la pieza ${pieza.codigo}.\n\nSaldo actual en sistema: ${pieza.stock}\nConteo físico ingresado: ${conteoFisico}\n\n¿Desea proceder con el ajuste automático?`);

    if (!confirmacion) return;

    let tipoAjuste = '';
    let entrada = 0;
    let salida = 0;
    let diferencia = 0;

    if (conteoFisico > pieza.stock) {
        tipoAjuste = 'AJUSTE_ENTRADA (+) (Cierre)';
        diferencia = conteoFisico - pieza.stock;
        entrada = diferencia;
        pieza.stock = conteoFisico;
    } else if (conteoFisico < pieza.stock) {
        tipoAjuste = 'AJUSTE_SALIDA (-) (Cierre)';
        diferencia = pieza.stock - conteoFisico;
        salida = diferencia;
        pieza.stock = conteoFisico;
    } else {
        alert('El saldo en sistema coincide con el conteo físico. No se requieren ajustes.');
        return;
    }

    movimientos.push({
        fecha: new Date().toLocaleString('sv-SE'),
        codigo: pieza.codigo,
        descripcion: pieza.descripcion,
        tipo: tipoAjuste,
        detalle: `Ajuste de inventario por inventario anual fin de año. Diferencia: ${diferencia}`,
        entrada,
        salida,
        saldo: pieza.stock
    });

    guardarDatos();
    actualizarSelects();
    filtroKardex.value = pieza.codigo;
    renderizarTablas();
    document.getElementById('conteo-fisico').value = ''; // Limpiar campo
    alert(`Inventario anual completado para ${pieza.codigo}. Se ha registrado un movimiento de ${tipoAjuste}.`);
});

// Evento: Cambiar filtro
filtroKardex.addEventListener('change', renderizarTablas);

// Evento: Imprimir
btnImprimir.addEventListener('click', () => {
    window.print();
});

// Inicializar
actualizarSelects();
renderizarTablas();
inputCantidadMov.dispatchEvent(new Event('input')); // Inicializar estado de botones de movimiento