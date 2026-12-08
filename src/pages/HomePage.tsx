import { FrequentlyAskedQuestions } from '../components/platform/FrequentlyAskedQuestions'
import { TechnologyEcosystem } from '../components/platform/TechnologyEcosystem'
import { MobileOperation } from '../components/platform/MobileOperation'
import { OrderJourney } from '../components/platform/OrderJourney'
import { ProgressiveGrowth } from '../components/platform/ProgressiveGrowth'
import { OperationEvolution } from '../components/platform/OperationEvolution'
import { WorkingMethod } from '../components/platform/WorkingMethod'
import { PlatformOverview } from '../components/platform/PlatformOverview'
import { SectorHangar } from '../components/hangar/SectorHangar'
// Narrativa reservada en src/experience/ para las próximas páginas por rubro.
import { ContactForm } from '../components/shared/ContactForm'
import { Seo } from '../components/shared/Seo';
export default function HomePage() { return <><Seo title="SAYRI | Ecosistema tecnológico para administrar microprocesos" description="SAYRI es un ecosistema tecnológico que administra microprocesos y conecta personas, información y herramientas. Empieza con una tarea y crece según tu operación." /><main id="main" className="home-page"><SectorHangar /><div id="historia-sayri"><div id="despues-de-la-historia" tabIndex={-1} /></div><PlatformOverview /><WorkingMethod /><OperationEvolution /><ProgressiveGrowth /><OrderJourney /><MobileOperation /><TechnologyEcosystem /><FrequentlyAskedQuestions /><ContactForm /></main></> }