import { useState } from "react";

type LoginProps = {
  setUsername : React.Dispatch<React.SetStateAction<string>>;
}


export function Login({setUsername} : LoginProps) {
  const [userInput, setUserInput] = useState('');

  const handleLoginSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setUsername(userInput);
  }
  

  return (
    <>
    <h1>Welcome</h1>
    <h2>How to call you</h2>
    <form 
      onSubmit={
        handleLoginSubmit
      }
    >
      <input type="text"
       placeholder="Your name" 
       value={userInput}
       onChange={
        (e) => {
          setUserInput(e.target.value);
        }
       }
      />
      <button>Login</button>
    </form>
    </>
  )
}