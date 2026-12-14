
import { useEffect, useState } from 'react'
import './App.css'
import { Chat } from './pages/Chat'
//import { Home } from './pages/Home';
import { Login } from './pages/Login';



function App() {
  const [username, setUsername] = useState('');
  return username ? (
     <Chat username={username} />
  ) : (
    <Login setUsername = {setUsername} />
  ) 

  useEffect(() => {
    function updateUsername() {
      setUsername("Navaneeth");
    }
    updateUsername();
  }, []);

  return (
    <Chat username={username}/>
  )
}

export default App
