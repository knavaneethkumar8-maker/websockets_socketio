import { useEffect } from "react"
import throttle from "lodash.throttle"



type HomeProps = {
  username: string
}

export function Home({ username }: HomeProps) {

  const WS_URL = `ws://localhost:8000?username=${username}`;

  useEffect(() => {
    const socket = new WebSocket(WS_URL);
    socket.addEventListener('message', (event) => {
      console.log(`Recieved message from server:`, event.data);
    });

    const THROTTLE = 50;
    const socketSenThrottled = throttle((data: string) => {
      if (socket.readyState === WebSocket.OPEN) {
        socket.send(data);
      }

    }
      , THROTTLE)

    window.addEventListener("mousemove", (e) => {
      const state = {
        x: e.clientX,
        y: e.clientY
      };

      socketSenThrottled(JSON.stringify(state));
    })
  }, []);

  return (
    <>
      <h1>Hey Welcome, {username}</h1>
    </>
  )
}