import { useCallback, useEffect, useState } from 'react'
import { OFFER } from './data/content'
import { checkStoredBooking, clearDraft, fetchOffer, hasStoredBooking, payForFranchise } from './lib/payment'
import AmbientGlows from './components/AmbientGlows'
import Benefits from './components/Benefits'
import BookedPanel from './components/BookedPanel'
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
  const [feeRupees, setFeeRupees] = useState(1000)
  const [confirmation, setConfirmation] = useState(null)
  const [booking, setBooking] = useState(null) // set once this visitor has paid
  const [checkingBooking, setCheckingBooking] = useState(hasStoredBooking) // avoids flashing the form at returning payers

  // Returning visitor who already paid: show the booked panel instead of the form.
  useEffect(() => {
    if (!checkingBooking) return
    checkStoredBooking()
      .then((b) => b && setBooking(b))
      .finally(() => setCheckingBooking(false))
  }, [checkingBooking])

  // Live count from the server; falls back to the static number if the API is unreachable.
  useEffect(() => {
    fetchOffer()
      .then((o) => {
        setSpotsLeft(o.spotsLeft)
        if (o.feeRupees) setFeeRupees(o.feeRupees)
      })
      .catch(() => {})
  }, [])

  // Resolves once the payment is verified; throws so the form can show the error.
  const handleRegister = async (values) => {
    let result
    try {
      result = await payForFranchise(values)
    } catch (err) {
      // This mobile number already paid (e.g. on another device): show the booked panel, not an error.
      if (err.code === 'ALREADY_PAID') {
        clearDraft()
        return setBooking({ refId: err.refId })
      }
      throw err
    }
    setSpotsLeft(result.spotsLeft)
    setBooking({ firstName: result.firstName, refId: result.refId })
    setConfirmation({ firstName: result.firstName, refId: result.refId })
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
          {booking ? (
            <BookedPanel booking={booking} />
          ) : checkingBooking ? (
            <section id="register" className="min-h-[24rem]" aria-busy="true" />
          ) : (
            <RegisterForm onSubmit={handleRegister} fee={feeRupees} />
          )}
          <FranchiseShorts />
        </main>
        <Footer />
      </div>

      <MobileActionBar />
      <SuccessModal data={confirmation} onClose={closeModal} />
    </>
  )
}
