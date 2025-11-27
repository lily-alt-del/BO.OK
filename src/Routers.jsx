import { Routes, Route } from 'react-router-dom'

import Head from './components/Head'
import Capa from './components/Capa'
import Paralax from './components/Parallax'


export default () => {
    return(
        <Routes>
            <Route path='/' element={Head()}/>
            <Route path='/capa' element={Capa()}/>
            <Route path='/paralax' element={Paralax()}/>
        </Routes>
    )
}