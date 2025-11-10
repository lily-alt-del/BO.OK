import { useState } from 'react'
// A importação do App.css foi removida daqui, pois já está no App.jsx
import Head from '../components/Head'
import Capa from '../components/Capa'
import Paralax from '../components/Paralax'
import Footer from '../components/Footer'

function Home() {
  const [count, setCount] = useState(0)

  return (
    <>
      <Head/>
      <Capa/>
      <Paralax/>
      <Footer/>
    </>
  )
}

export default Home;