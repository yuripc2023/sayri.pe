import { SolutionNavigation } from '../components/solutions/SolutionNavigation'
import { SolutionTabs } from '../components/solutions/SolutionTabs'
import { Link } from 'react-router-dom'
import { Seo } from '../components/shared/Seo'
import { ScheduleDemoButton } from '../components/shared/ScheduleDemoButton'
import { SectorMascot } from '../components/hangar/SectorMascot'
import { armors } from '../data/armors'
import './logistics.css'

const modules = [
  ['Flota y documentos', 'Conoce los vehículos que mueven tu operación.', 'Registra placa, marca, modelo, tipo, año, color, VIN, tarjeta vehicular, fotografía y carga útil máxima. Consulta y filtra las fechas de vencimiento del seguro y la revisión técnica.'],
  ['Cargas consolidadas', 'Reúne los documentos de cada despacho.', 'Agrupa transacciones en una carga con código propio. Asigna vehículo, transportista y conductor; incorpora o retira documentos y recalcula los totales de la carga.'],
  ['Programación y estados', 'Dale contexto a cada traslado.', 'Registra direcciones y ubigeos de origen y destino. Compara la salida programada y real con la llegada estimada y real, y actualiza manualmente el estado del despacho.'],
  ['Peso, bultos y capacidad', 'Prepara la carga con sus cantidades a la vista.', 'Consulta el peso total, los bultos y el resumen de productos. Identifica cuándo la carga excede la capacidad útil registrada del vehículo antes de continuar la operación.'],
  ['Puntos de entrega', 'Organiza las paradas de tu distribución.', 'Consulta los puntos de entrega asociados al despacho y actualiza manualmente su orden para preparar el recorrido del equipo.'],
  ['Inventario y movimientos', 'Conecta el despacho con tu mercadería.', 'Consulta productos, presentaciones, existencias y kardex. Complementa la operación con transferencias y su recepción, ajustes de ingreso y salida, consignaciones y devoluciones.'],
]
const steps = [
  ['Prepara los documentos', 'Reúne las transacciones y revisa la mercadería que formará parte de la carga.'],
  ['Asigna la carga', 'Selecciona vehículo, transportista y conductor. Comprueba peso, bultos y capacidad.'],
  ['Programa las entregas', 'Define origen, destino y horarios; ordena manualmente los puntos de entrega.'],
  ['Actualiza el despacho', 'Registra los cambios de estado y los horarios reales para consultar el avance.'],
]
const states = ['Borrador', 'Programado', 'En tránsito', 'Entregado']

export default function LogisticsPage() {
  const armor = armors.find(item => item.slug === 'distribucion-logistica')!
  return <main id="main" className="logistics-page">
    <Seo title="Distribución y logística | Flota y despachos | SAYRI" description="Organiza vehículos, cargas consolidadas, programación, entregas e inventario con SAYRI. Conecta la información de tu operación logística en una sola plataforma."/>
    <SolutionNavigation slug="distribucion-logistica"/>
    <div className="logistics-hero">
      <div><Link className="text-link" to="/soluciones">← Todas las soluciones</Link><p className="eyebrow">SAYRI / DISTRIBUCIÓN Y LOGÍSTICA</p><h1>Cada carga en orden.<br/><em>Cada entrega con contexto.</em></h1><p className="lead">Conecta vehículos, documentos y mercadería para organizar tus despachos desde la preparación hasta la entrega.</p><p className="logistics-note">Una base para transporte de carga y distribución, con cargas consolidadas, programación y control de inventario. Definimos las pantallas y conexiones que necesita tu equipo.</p><div className="actions"><ScheduleDemoButton/><a className="text-link" href="#funcionalidades">Explorar la solución ↓</a></div></div>
      <div className="logistics-portrait"><span className="eyebrow">DEL ALMACÉN A CADA DESTINO</span><SectorMascot armor={armor} priority="high"/><p>SAYRI DISTRIBUCIÓN<span>Tu especialista en cargas y entregas</span></p></div>
    </div>
    <SolutionTabs slug="distribucion-logistica">
    <section id="funcionalidades" aria-labelledby="logistics-modules"><p className="eyebrow">UNA OPERACIÓN CONECTADA</p><h2 id="logistics-modules">Los detalles de tu despacho,<br/><em>en el mismo lugar.</em></h2><p className="lead">Aprovecha la base logística de SAYRI para reunir la información que acompaña a cada traslado.</p><div className="logistics-grid">{modules.map(([title, benefit, text], index) => <article key={title}><span className="eyebrow">0{index + 1} / GESTIÓN</span><h3>{title}</h3><p className="logistics-benefit">{benefit}</p><p>{text}</p></article>)}</div></section>
    <section className="logistics-tracking" aria-labelledby="logistics-states"><div><p className="eyebrow">SEGUIMIENTO POR ESTADO</p><h2 id="logistics-states">Un recorrido claro<br/>para cada carga.</h2><p className="lead">Consulta en qué etapa está el despacho y conserva sus responsables, documentos y horarios asociados.</p><p className="logistics-note">Los estados se actualizan manualmente. También puedes registrar un despacho como anulado.</p></div><div className="logistics-state-panel"><p className="eyebrow">ETAPAS DEL DESPACHO</p><ol>{states.map((state, index) => <li key={state}><span aria-hidden="true">0{index + 1}</span><strong>{state}</strong></li>)}</ol><p>Información de la operación, sin seguimiento GPS en tiempo real.</p></div></section>
    <section aria-labelledby="logistics-process"><p className="eyebrow">CÓMO SE CONECTA TU EQUIPO</p><h2 id="logistics-process">De preparar la carga<br/>a registrar la entrega.</h2><ol className="logistics-steps">{steps.map(([title, text], index) => <li key={title}><span aria-hidden="true">0{index + 1}</span><h3>{title}</h3><p>{text}</p></li>)}</ol></section>
    <section className="logistics-connections" aria-labelledby="logistics-connections"><p className="eyebrow">MÁS ALLÁ DEL TRASLADO</p><h2 id="logistics-connections">La logística es parte<br/>de toda tu empresa.</h2><div className="logistics-grid"><article><h3>Clientes y responsables</h3><p>Centraliza clientes, contactos, direcciones, teléfonos, zonas y rutas, junto con los datos de transportistas y conductores.</p></article><article><h3>Pedidos y documentación</h3><p>Vincula la preparación con pedidos de venta y compra y con guías de compra, venta e internas. La emisión electrónica requiere verificar configuración y proveedor.</p></article><article><h3>Finanzas y seguimiento comercial</h3><p>Complementa con cuentas por cobrar y pagar, pagos y gastos. El CRM permite dar seguimiento a solicitudes de servicios. La rentabilidad por viaje requiere una vinculación específica.</p></article></div></section>
    <section className="logistics-scope" aria-labelledby="logistics-scope"><p className="eyebrow">UNA IMPLEMENTACIÓN A TU MEDIDA</p><h2 id="logistics-scope">Primero, los procesos<br/>que necesitas resolver.</h2><p className="lead">El punto de partida es la base de servicios y datos disponible. Construimos y conectamos las pantallas de operación según el alcance acordado; esta página presenta la solución y no es un panel operativo.</p><div className="logistics-scope-grid"><article><h3>Una primera etapa concreta</h3><p>Registro de vehículos, consolidación de documentos, asignación de conductor, orden de entregas y actualización de estados. Los indicadores del resumen se construyen a partir de esos datos.</p></article><article><h3>Portal y acceso por empresa</h3><p>Un portal de clientes requiere implementar y verificar el acceso restringido a sus despachos y documentos. Antes de habilitar varias empresas se debe revisar el aislamiento de los datos y los permisos.</p></article></div><details><summary>Ampliaciones que requieren desarrollo adicional</summary><p>GPS en tiempo real, optimización automática de rutas, comprobantes de entrega con firma o fotografía, aplicación para conductores sin conexión, mantenimiento vehicular, combustible y neumáticos.</p><p>También requieren desarrollo el tarifario automático de fletes, las notificaciones por WhatsApp, SMS o correo y la gestión avanzada de almacén con ubicaciones, picking y packing. El orden manual de paradas no constituye optimización automática de rutas.</p></details></section>
    </SolutionTabs>
    <section className="logistics-cta" aria-labelledby="logistics-demo"><p className="eyebrow">CONOCE SAYRI DISTRIBUCIÓN</p><h2 id="logistics-demo">El siguiente despacho<br/><em>empieza con más orden.</em></h2><p className="lead">Cuéntanos cómo organizas tus cargas, vehículos y entregas. Revisemos juntos el alcance para tu operación.</p><div className="actions"><ScheduleDemoButton/><Link className="text-link" to="/#contacto">Cuéntanos qué necesitas ↗</Link></div></section>
  </main>
}
