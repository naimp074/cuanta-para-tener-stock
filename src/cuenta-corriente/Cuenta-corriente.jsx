import { useState, useEffect } from "react";
import { Container, Card, Table, Button } from "react-bootstrap";
import Swal from "sweetalert2";

const CuentaCorriente = () => {
  const [cuentas, setCuentas] = useState({});

  useEffect(() => {
    const cuentasGuardadas = localStorage.getItem("cuentasCorrientes");
    if (cuentasGuardadas) {
      const parsed = JSON.parse(cuentasGuardadas);

      // 🔹 Descontar cuotas mensuales automáticamente
      const hoy = new Date();
      let actualizado = { ...parsed };

      Object.keys(actualizado).forEach((cliente) => {
        const cuenta = actualizado[cliente];
        if (!cuenta.ultimaFecha) cuenta.ultimaFecha = hoy.toISOString();

        let ultima = new Date(cuenta.ultimaFecha);
        while (
          hoy.getMonth() > ultima.getMonth() ||
          hoy.getFullYear() > ultima.getFullYear()
        ) {
          // 🔹 Restar cuota mensual
          cuenta.saldo -= cuenta.cuota;
          if (cuenta.saldo < 0) cuenta.saldo = 0;
          ultima.setMonth(ultima.getMonth() + 1);
        }

        cuenta.ultimaFecha = hoy.toISOString();
      });

      setCuentas(actualizado);
      localStorage.setItem("cuentasCorrientes", JSON.stringify(actualizado));
    }
  }, []);

  const registrarPago = (cliente) => {
    Swal.fire({
      title: `Pago de ${cliente}`,
      input: "number",
      inputLabel: `Saldo pendiente: $${cuentas[cliente].saldo}`,
      inputAttributes: { min: 0, max: cuentas[cliente].saldo },
      showCancelButton: true,
      confirmButtonText: "Registrar Pago",
    }).then((result) => {
      if (result.isConfirmed) {
        const abono = parseFloat(result.value) || 0;
        if (abono <= 0) {
          Swal.fire("⚠️ Error", "El monto debe ser mayor a 0", "warning");
          return;
        }

        const cuentasActualizadas = { ...cuentas };
        cuentasActualizadas[cliente].saldo -= abono;
        if (cuentasActualizadas[cliente].saldo < 0)
          cuentasActualizadas[cliente].saldo = 0;

        setCuentas(cuentasActualizadas);
        localStorage.setItem(
          "cuentasCorrientes",
          JSON.stringify(cuentasActualizadas)
        );

        // 🔹 Guardar pago en historial global para reportes
        const nuevoPago = {
          fecha: new Date().toISOString(),
          total: abono,
          cliente,
        };
        const pagosGuardados =
          JSON.parse(localStorage.getItem("pagosCorrientes")) || [];
        pagosGuardados.push(nuevoPago);
        localStorage.setItem(
          "pagosCorrientes",
          JSON.stringify(pagosGuardados)
        );

        Swal.fire(
          "✅ Pago registrado",
          `Nuevo saldo: $${cuentasActualizadas[cliente].saldo}`,
          "success"
        );
      }
    });
  };

  const agregarCliente = () => {
    Swal.fire({
      title: "Nuevo Cliente",
      html: `
        <input id="nombre" class="swal2-input" placeholder="Nombre del cliente">
        <input id="saldo" type="number" class="swal2-input" placeholder="Saldo inicial">
        <input id="cuota" type="number" class="swal2-input" placeholder="Cuota mensual">
      `,
      focusConfirm: false,
      preConfirm: () => {
        const nombre = document.getElementById("nombre").value;
        const saldo = parseFloat(document.getElementById("saldo").value) || 0;
        const cuota = parseFloat(document.getElementById("cuota").value) || 0;

        if (!nombre) {
          Swal.showValidationMessage("El nombre es obligatorio");
          return false;
        }

        return { nombre, saldo, cuota };
      },
    }).then((result) => {
      if (result.isConfirmed) {
        const { nombre, saldo, cuota } = result.value;
        const cuentasActualizadas = {
          ...cuentas,
          [nombre]: { saldo, cuota, ultimaFecha: new Date().toISOString() },
        };

        setCuentas(cuentasActualizadas);
        localStorage.setItem(
          "cuentasCorrientes",
          JSON.stringify(cuentasActualizadas)
        );

        Swal.fire("✅ Cliente agregado", `${nombre} con saldo $${saldo}`, "success");
      }
    });
  };

  return (
    <Container>
      <Card className="p-3 shadow">
        <h1>📒 Cuenta Corriente</h1>
        <Button variant="primary" className="mb-3" onClick={agregarCliente}>
          ➕ Agregar Cliente
        </Button>

        {Object.keys(cuentas).length === 0 ? (
          <p>No hay clientes en cuenta corriente.</p>
        ) : (
          // 🔹 Tabla ahora es responsive
          <div className="table-responsive">
            <Table striped bordered hover>
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Saldo Pendiente</th>
                  <th>Cuota Mensual</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(cuentas).map(([cliente, data]) => (
                  <tr key={cliente}>
                    <td>{cliente}</td>
                    <td>${data.saldo}</td>
                    <td>${data.cuota}</td>
                    <td>
                      <Button
                        size="sm"
                        variant="info"
                        onClick={() => registrarPago(cliente)}
                      >
                        Registrar Pago
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        )}
      </Card>
    </Container>
  );
};

export default CuentaCorriente;
