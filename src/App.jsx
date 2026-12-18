import { useCallback, useState } from 'react'
import { OFFER } from './data/content'
import AmbientGlows from './components/AmbientGlows'
import Benefits from './components/Benefits'
import Comparison from './components/Comparison'
import Fireworks from './components/Fireworks'
import Footer from './components/Footer'
import FranchiseShorts from './components/FranchiseShorts'
import Header from './components/Header'
import Hero from './components/Hero'
import MobileActionBar from './components/MobileActionBar'
import Process from './components/Process'
import RegisterForm from './components/RegisterForm'
import SuccessModal from './components/SuccessModal'

export default function App() {
  const [spotsLeft, setSpotsLeft] = useState(OFFER.initialSpotsLeft)
  const [confirmation, setConfirmation] = useState(null)

  const handleRegister = (values) => {
    // TODO: send `values` to your backend / CRM / Google Sheet here.
    setSpotsLeft((n) => (n > 1 ? n - 1 : n))
    setConfirmation({
      firstName: values.fullName.split(' ')[0],
      refId: `CD2027-${Math.floor(1000 + Math.random() * 9000)}`,
    })
  }

  const closeModal = useCallback(() => setConfirmation(null), [])

  return (
    <>
      <Fireworks />
      <AmbientGlows />

      <div className="relative z-[1] flex min-h-screen w-full flex-col">
        <Header />
        <main className="w-full flex-grow">
          <Hero spotsLeft={spotsLeft} />
          <Comparison />
          <Benefits />
          <Process />
          <RegisterForm onSubmit={handleRegister} />
          <FranchiseShorts />
        </main>
        <Footer />
      </div>

      <MobileActionBar />
      <SuccessModal data={confirmation} onClose={closeModal} />
    </>
  )
}
