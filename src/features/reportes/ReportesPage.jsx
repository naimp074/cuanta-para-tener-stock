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
  const [pagos, setPagos] = useState([]);
  const [porDia, setPorDia] = useState([]);
  const [porMes, setPorMes] = useState([]);
  const [porAnio, setPorAnio] = useState([]);
  const [totalIngresos, setTotalIngresos] = useState(0);

  useEffect(() => {
    const ventasGuardadas = JSON.parse(localStorage.getItem("ventas")) || [];
    const pagosGuardados = JSON.parse(localStorage.getItem("pagosCorrientes")) || [];

    setVentas(ventasGuardadas);
    setPagos(pagosGuardados);

    // 🔹 Agrupar ingresos (ventas + pagos) por día
    const ingresosDia = {};
    [...ventasGuardadas, ...pagosGuardados].forEach((mov) => {
      const fecha = new Date(mov.fecha).toLocaleDateString("es-AR");
      ingresosDia[fecha] = (ingresosDia[fecha] || 0) + mov.total;
    });
    setPorDia(Object.keys(ingresosDia).map((d) => ({ fecha: d, total: ingresosDia[d] })));

    // 🔹 Agrupar por mes
    const ingresosMes = {};
    [...ventasGuardadas, ...pagosGuardados].forEach((mov) => {
      const f = new Date(mov.fecha);
      const clave = `${f.getMonth() + 1}/${f.getFullYear()}`;
      ingresosMes[clave] = (ingresosMes[clave] || 0) + mov.total;
    });
    setPorMes(Object.keys(ingresosMes).map((m) => ({ mes: m, total: ingresosMes[m] })));

    // 🔹 Agrupar por año
    const ingresosAnio = {};
    [...ventasGuardadas, ...pagosGuardados].forEach((mov) => {
      const anio = new Date(mov.fecha).getFullYear();
      ingresosAnio[anio] = (ingresosAnio[anio] || 0) + mov.total;
    });
    setPorAnio(Object.keys(ingresosAnio).map((a) => ({ anio: a, total: ingresosAnio[a] })));

    // 🔹 Total general
    const totalVentas = ventasGuardadas.reduce((acc, v) => acc + v.total, 0);
    const totalPagos = pagosGuardados.reduce((acc, p) => acc + p.total, 0);
    setTotalIngresos(totalVentas + totalPagos);
  }, []);

  return (
    <Container>
      <Card className="p-3 shadow">
        <h1>📊 Reportes</h1>
        <p>
          Aquí se muestran las ganancias diarias, mensuales y anuales, incluyendo ventas 💰 y
          pagos de clientes de cuenta corriente 🧾.
        </p>

        <h2 className="text-success">💵 Total Ingresos: ${totalIngresos.toLocaleString("es-AR")}</h2>

        <h3>Ingresos por Día</h3>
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

        <h3 className="mt-4">Ingresos por Mes</h3>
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

        <h3 className="mt-4">Ingresos por Año</h3>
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
