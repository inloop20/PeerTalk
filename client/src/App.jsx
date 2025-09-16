import {Route,Routes,BrowserRouter} from 'react-router-dom'
import Sender from './sender'
import Reciever from './reciever'

function App() {

  return (
    <BrowserRouter>
    <Routes>
      <Route path='/sender' element={<Sender/>}/>
      <Route path='/reciever' element={<Reciever/>}/>
    </Routes>
    </BrowserRouter>
  )
}

export default App
