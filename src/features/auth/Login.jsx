import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { Container, Form, Button, Card } from "react-bootstrap";
import Swal from "sweetalert2";

const Login = () => {
  const { login } = useAuth();
  const [nombre, setNombre] = useState("");
  const [password, setPassword] = useState("");

  // 🔹 Leer credenciales desde .env
  const ADMIN_USER = import.meta.env.VITE_ADMIN_USER;
  const ADMIN_PASS = import.meta.env.VITE_ADMIN_PASS;

  const handleSubmit = (e) => {
    e.preventDefault();

    if (nombre === ADMIN_USER && password === ADMIN_PASS) {
      // ✅ Guardar sesión en localStorage
      localStorage.setItem("usuario", nombre);

      login(nombre);
      Swal.fire("✅ Bienvenido", "Has iniciado sesión como administrador", "success");
    } else {
      Swal.fire("❌ Error", "Usuario o contraseña incorrectos", "error");
    }
  };

  return (
    <Container className="d-flex justify-content-center align-items-center vh-100">
      <Card className="p-4 shadow" style={{ width: "350px" }}>
        <h3 className="text-center mb-3">Iniciar Sesión</h3>
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>Usuario</Form.Label>
            <Form.Control
              type="text"
              placeholder="Ingrese su usuario"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Contraseña</Form.Label>
            <Form.Control
              type="password"
              placeholder="Ingrese su contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </Form.Group>

          <Button variant="primary" type="submit" className="w-100">
            Entrar
          </Button>
        </Form>
      </Card>
    </Container>
  );
};

export default Login;
