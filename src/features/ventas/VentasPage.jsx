import { useState, useEffect } from "react";
import { Container, Card, Table, Button, Form } from "react-bootstrap";
import Swal from "sweetalert2";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const VentasPage = () => {
  const [productos, setProductos] = useState([]);
  const [carrito, setCarrito] = useState([]);

  useEffect(() => {
    const productosGuardados = localStorage.getItem("productos");
    if (productosGuardados) {
      setProductos(JSON.parse(productosGuardados));
    }
  }, []);

  const agregarAlCarrito = (prod, cantidad) => {
    if (!cantidad || cantidad <= 0) {
      Swal.fire("⚠️ Error", "La cantidad debe ser mayor a 0", "warning");
      return;
    }
    if (cantidad > prod.cantidad) {
      Swal.fire("❌ Stock insuficiente", "No hay suficiente stock", "error");
      return;
    }

    const itemCarrito = { ...prod, cantidadVenta: cantidad };
    setCarrito([...carrito, itemCarrito]);
  };

  const confirmarVenta = () => {
    if (carrito.length === 0) {
      Swal.fire("⚠️ Carrito vacío", "Agrega productos antes de vender", "warning");
      return;
    }

    // 🔹 Actualizar stock
    const nuevoStock = productos.map((prod) => {
      const vendido = carrito.find((item) => item.nombre === prod.nombre);
      if (vendido) {
        return { ...prod, cantidad: prod.cantidad - vendido.cantidadVenta };
      }
      return prod;
    });

    setProductos(nuevoStock);
    localStorage.setItem("productos", JSON.stringify(nuevoStock));

    // 🔹 Registrar venta en localStorage
    const totalVenta = carrito.reduce(
      (acc, item) => acc + item.cantidadVenta * item.venta,
      0
    );

    const nuevaVenta = {
      fecha: new Date().toISOString(),
      total: totalVenta,
      items: carrito,
    };

    const ventasGuardadas = JSON.parse(localStorage.getItem("ventas")) || [];
    ventasGuardadas.push(nuevaVenta);
    localStorage.setItem("ventas", JSON.stringify(ventasGuardadas));

    // 🔹 Generar factura PDF
    generarFactura(totalVenta);

    setCarrito([]);
    Swal.fire("✅ Venta realizada", "Factura generada con éxito", "success");
  };

  const generarFactura = (total) => {
    const doc = new jsPDF();

    const fecha = new Date().toLocaleDateString("es-AR");
    const vencimiento = new Date();
    vencimiento.setDate(vencimiento.getDate() + 7);

    // 🔹 Encabezado
    doc.setFontSize(16);
    doc.text("FACTURA", 14, 20);

    doc.setFontSize(11);
    doc.text("Cliente:", 14, 35);
    doc.text("Unknown", 40, 35);

    doc.text("Factura Nº:", 140, 30);
    doc.text(`${Math.floor(Math.random() * 1000000)}`, 180, 30);

    doc.text("Fecha:", 140, 36);
    doc.text(fecha, 180, 36);

    doc.text("Vencimiento:", 140, 42);
    doc.text(vencimiento.toLocaleDateString("es-AR"), 180, 42);

    doc.text("Estado del pago:", 140, 48);
    doc.text("Pagado", 180, 48);

    // 🔹 Tabla de productos
    const items = carrito.map((item, index) => [
      index + 1,
      item.nombre,
      item.cantidadVenta,
      item.venta.toLocaleString("es-AR"),
      "---",
      "0,00%",
      (item.cantidadVenta * item.venta).toLocaleString("es-AR"),
    ]);

    autoTable(doc, {
      startY: 60,
      head: [["#", "Descripción de artículo", "Cantidad", "Precio", "Impuesto", "Descuento", "Total"]],
      body: items,
      styles: { halign: "center" },
      headStyles: { fillColor: [230, 230, 230] },
    });

    const finalY = doc.lastAutoTable.finalY;

    // 🔹 Totales
    doc.setFontSize(12);
    doc.text(`Total: $ ${total.toLocaleString("es-AR")}`, 150, finalY + 10);

    // 🔹 Detalle de pago
    doc.setFontSize(11);
    doc.text("Método de pago:", 14, finalY + 20);
    doc.text("Cash:", 14, finalY + 30);
    doc.text(`$ ${total.toLocaleString("es-AR")}`, 50, finalY + 30);

    doc.text("Cantidad pagada:", 14, finalY + 40);
    doc.text(`$ ${total.toLocaleString("es-AR")}`, 50, finalY + 40);

    doc.text("Cantidad adeudada:", 14, finalY + 50);
    doc.text("$ 0,00", 50, finalY + 50);

    // 🔹 Descargar PDF
    doc.save("factura.pdf");
  };

  return (
    <Container>
      <Card className="p-3 shadow">
        <h1>Ventas</h1>

        {/* 🔹 Tabla de productos ahora es responsive */}
        <div className="table-responsive">
          <Table striped bordered hover>
            <thead>
              <tr>
                <th>Producto</th>
                <th>Stock</th>
                <th>Precio Venta</th>
                <th>Cantidad a vender</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {productos.map((prod, index) => (
                <tr key={index}>
                  <td>{prod.nombre}</td>
                  <td>{prod.cantidad}</td>
                  <td>${prod.venta}</td>
                  <td>
                    <Form.Control
                      type="number"
                      min="1"
                      max={prod.cantidad}
                      id={`cantidad-${index}`}
                    />
                  </td>
                  <td>
                    <Button
                      variant="success"
                      size="sm"
                      onClick={() =>
                        agregarAlCarrito(
                          prod,
                          parseInt(
                            document.getElementById(`cantidad-${index}`).value
                          )
                        )
                      }
                    >
                      Agregar
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>

        <h3>🛒 Carrito</h3>
        {/* 🔹 Tabla del carrito ahora también es responsive */}
        <div className="table-responsive">
          <Table bordered>
            <thead>
              <tr>
                <th>Producto</th>
                <th>Cantidad</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {carrito.map((item, index) => (
                <tr key={index}>
                  <td>{item.nombre}</td>
                  <td>{item.cantidadVenta}</td>
                  <td>${item.cantidadVenta * item.venta}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>

        <Button variant="primary" onClick={confirmarVenta}>
          Confirmar Venta y Generar Factura
        </Button>
      </Card>
    </Container>
  );
};

export default VentasPage;
