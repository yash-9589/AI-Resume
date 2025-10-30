import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Home from './pages/Home';
import About from './pages/About';

import Services from './pages/Services';
import Root from './pages/Root';
import Contact from './pages/Contact';
import GenerateResume from './pages/GenerateResume';
import {Toaster} from 'react-hot-toast';

function App() {
  return (
    <>
      <BrowserRouter>
      <Toaster/>
        <Routes>
       
          <Route path='/' element={<Root />}>
            <Route index element={<Home />} />
            <Route path='home' element={<Home />}/>
            <Route path='about' element={<About/>}/>
          
            <Route path='services' element={<Services />}/>
            <Route path='contact' element={<Contact />}/>
            <Route path='generate-resume' element={<GenerateResume />}/>
            
          </Route>
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App;
