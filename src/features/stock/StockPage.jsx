import { useState, useEffect } from "react";
import { Container, Card, Form, Button, Table, Image } from "react-bootstrap";
import * as XLSX from "xlsx";
import Swal from "sweetalert2";

const StockPage = () => {
  const [productos, setProductos] = useState([]);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [editIndex, setEditIndex] = useState(null);
  const [nuevoProducto, setNuevoProducto] = useState({
    nombre: "",
    costo: "",
    venta: "",
    cantidad: "",
    proveedor: "",
    telefono: "",
    imagen: "",
  });

  useEffect(() => {
    const productosGuardados = localStorage.getItem("productos");
    if (productosGuardados) {
      try {
        setProductos(JSON.parse(productosGuardados));
      } catch (error) {
        console.error("Error al parsear productos:", error);
        setProductos([]);
      }
    }
  }, []);

  useEffect(() => {
    if (productos.length > 0) {
      localStorage.setItem("productos", JSON.stringify(productos));
    }
  }, [productos]);

  const handleChange = (e) => {
    setNuevoProducto({
      ...nuevoProducto,
      [e.target.name]: e.target.value,
    });
  };

  const handleGuardarProducto = (e) => {
    e.preventDefault();

    let productosActualizados;

    if (editIndex !== null) {
      productosActualizados = [...productos];
      productosActualizados[editIndex] = nuevoProducto;
      setEditIndex(null);
      Swal.fire("✅ Actualizado", "El producto fue editado con éxito", "success");
    } else {
      productosActualizados = [...productos, nuevoProducto];
      Swal.fire("✅ Guardado", "El producto fue agregado con éxito", "success");
    }

    productosActualizados.sort((a, b) =>
      a.nombre.localeCompare(b.nombre, "es", { sensitivity: "base" })
    );

    setProductos(productosActualizados);
    setNuevoProducto({
      nombre: "",
      costo: "",
      venta: "",
      cantidad: "",
      proveedor: "",
      telefono: "",
      imagen: "",
    });
    setMostrarFormulario(false);
  };

  const handleExcelUpload = (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();

    reader.onload = (event) => {
      const data = new Uint8Array(event.target.result);
      const workbook = XLSX.read(data, { type: "array" });
      const sheetName = workbook.SheetNames[0];
      const sheet = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

      const productosExcel = sheet.map((row) => ({
        nombre: row.Nombre || row.Producto || "",
        costo: row.Costo || "",
        venta: row.Venta || "",
        cantidad: row.Cantidad || "",
        proveedor: row.Proveedor || "",
        telefono: row.Telefono || "",
        imagen: row.Imagen || "",
      }));

      const productosActualizados = [...productos, ...productosExcel];

      productosActualizados.sort((a, b) =>
        a.nombre.localeCompare(b.nombre, "es", { sensitivity: "base" })
      );

      setProductos(productosActualizados);
      Swal.fire("📂 Importado", "Productos cargados desde Excel", "success");
    };

    reader.readAsArrayBuffer(file);
  };

  const handleEliminar = (index) => {
    Swal.fire({
      title: "¿Estás seguro?",
      text: "No podrás revertir esta acción",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
    }).then((result) => {
      if (result.isConfirmed) {
        const productosActualizados = productos.filter((_, i) => i !== index);
        setProductos(productosActualizados);
        Swal.fire("🗑️ Eliminado", "El producto fue eliminado", "success");
      }
    });
  };

  const handleEditar = (index) => {
    setNuevoProducto(productos[index]);
    setEditIndex(index);
    setMostrarFormulario(true);
  };

  return (
    <Container fluid>
      <Card className="p-3 shadow">
        <h1>Gestión de Stock</h1>

        {!mostrarFormulario && (
          <Button
            variant="success"
            className="mb-3"
            onClick={() => setMostrarFormulario(true)}
          >
            Cargar Producto
          </Button>
        )}

        {mostrarFormulario && (
          <Form onSubmit={handleGuardarProducto} className="mb-3">
            <Form.Group className="mb-2">
              <Form.Label>Nombre del Producto</Form.Label>
              <Form.Control
                type="text"
                name="nombre"
                value={nuevoProducto.nombre}
                onChange={handleChange}
                required
              />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Precio Costo</Form.Label>
              <Form.Control
                type="number"
                name="costo"
                value={nuevoProducto.costo}
                onChange={handleChange}
              />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Precio Venta</Form.Label>
              <Form.Control
                type="number"
                name="venta"
                value={nuevoProducto.venta}
                onChange={handleChange}
              />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Cantidad</Form.Label>
              <Form.Control
                type="number"
                name="cantidad"
                value={nuevoProducto.cantidad}
                onChange={handleChange}
              />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Proveedor</Form.Label>
              <Form.Control
                type="text"
                name="proveedor"
                value={nuevoProducto.proveedor}
                onChange={handleChange}
              />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Teléfono</Form.Label>
              <Form.Control
                type="text"
                name="telefono"
                value={nuevoProducto.telefono}
                onChange={handleChange}
              />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>URL de la Imagen</Form.Label>
              <Form.Control
                type="text"
                name="imagen"
                placeholder="https://ejemplo.com/imagen.jpg"
                value={nuevoProducto.imagen || ""}
                onChange={handleChange}
              />
            </Form.Group>
            {nuevoProducto.imagen && (
              <div className="mb-2">
                <Image src={nuevoProducto.imagen} thumbnail width={100} />
              </div>
            )}
            <Button type="submit" variant="primary">
              {editIndex !== null ? "Actualizar Producto" : "Guardar Producto"}
            </Button>{" "}
            <Button
              variant="secondary"
              onClick={() => {
                setMostrarFormulario(false);
                setEditIndex(null);
                setNuevoProducto({
                  nombre: "",
                  costo: "",
                  venta: "",
                  cantidad: "",
                  proveedor: "",
                  telefono: "",
                  imagen: "",
                });
              }}
            >
              Cancelar
            </Button>
          </Form>
        )}

        <Form.Group controlId="formFile" className="mb-3">
          <Form.Label>Cargar Excel</Form.Label>
          <Form.Control type="file" accept=".xlsx, .xls" onChange={handleExcelUpload} />
        </Form.Group>

        {/* 🔹 Tabla responsive */}
        <div className="table-responsive">
          <Table striped bordered hover>
            <thead>
              <tr>
                <th>Imagen</th>
                <th>Nombre</th>
                <th>Costo</th>
                <th>Venta</th>
                <th>Cantidad</th>
                <th>Proveedor</th>
                <th>Teléfono</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {productos.map((prod, index) => (
                <tr key={index}>
                  <td>
                    {prod.imagen ? (
                      <Image src={prod.imagen} thumbnail width={80} />
                    ) : (
                      "Sin imagen"
                    )}
                  </td>
                  <td>{prod.nombre}</td>
                  <td>{prod.costo}</td>
                  <td>{prod.venta}</td>
                  <td>{prod.cantidad}</td>
                  <td>{prod.proveedor}</td>
                  <td>{prod.telefono}</td>
                  <td>
                    <Button
                      variant="warning"
                      size="sm"
                      className="me-2"
                      onClick={() => handleEditar(index)}
                    >
                      Editar
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleEliminar(index)}
                    >
                      Eliminar
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </Card>
    </Container>
  );
};

export default StockPage;
