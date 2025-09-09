import { useEffect, useState } from "react";
import { Container, Card } from "react-bootstrap";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const ReportesPage = () => {
  const [ventas, setVentas] = useState([]);
  const [porDia, setPorDia] = useState([]);
  const [porMes, setPorMes] = useState([]);
  const [porAnio, setPorAnio] = useState([]);

  useEffect(() => {
    const ventasGuardadas = JSON.parse(localStorage.getItem("ventas")) || [];
    setVentas(ventasGuardadas);

    // 🔹 Agrupado por día
    const ventasDia = {};
    ventasGuardadas.forEach((v) => {
      const fecha = new Date(v.fecha).toLocaleDateString("es-AR");
      ventasDia[fecha] = (ventasDia[fecha] || 0) + v.total;
    });
    setPorDia(Object.keys(ventasDia).map((d) => ({ fecha: d, total: ventasDia[d] })));

    // 🔹 Agrupado por mes
    const ventasMes = {};
    ventasGuardadas.forEach((v) => {
      const f = new Date(v.fecha);
      const clave = `${f.getMonth() + 1}/${f.getFullYear()}`;
      ventasMes[clave] = (ventasMes[clave] || 0) + v.total;
    });
    setPorMes(Object.keys(ventasMes).map((m) => ({ mes: m, total: ventasMes[m] })));

    // 🔹 Agrupado por año
    const ventasAnio = {};
    ventasGuardadas.forEach((v) => {
      const anio = new Date(v.fecha).getFullYear();
      ventasAnio[anio] = (ventasAnio[anio] || 0) + v.total;
    });
    setPorAnio(Object.keys(ventasAnio).map((a) => ({ anio: a, total: ventasAnio[a] })));
  }, []);

  return (
    <Container>
      <Card className="p-3 shadow">
        <h1>📊 Reportes</h1>
        <p>Aquí se muestran las ganancias diarias, mensuales y anuales.</p>

        <h3>Ventas por Día</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={porDia}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="fecha" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="total" stroke="#8884d8" />
          </LineChart>
        </ResponsiveContainer>

        <h3 className="mt-4">Ventas por Mes</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={porMes}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="mes" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="total" fill="#82ca9d" />
          </BarChart>
        </ResponsiveContainer>

        <h3 className="mt-4">Ventas por Año</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={porAnio}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="anio" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="total" fill="#ffc658" />
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </Container>
  );
};

export default ReportesPage;
