import { useEffect, useState, type FormEvent } from "react";
import { io, Socket } from "socket.io-client";
import "./Chat.css";
import { v4 as uuidv4 } from "uuid";

type ChatProps = {
  username: string;
};

type ChatItem = {
  id: string;
  name: string;
  isGroup?: boolean;
};

type ChatDetails = {
  id: string,
  type: string,
  name: string,
  members: [],
  messages: [],
  key: string
};

type ChatMessage = {
  id: string,
  chatId: string,
  message: string,
  sender: string,
  time: string,
  seen_status: string
};



const initialChatMessages = [
  {
    id: '1',
    chatId: 'c1',
    message: "Hey How are you",
    sender: "Navaneeth",
    time: "2 40 pm",
    seen_status: "seen"
  },
  {
    id: '2',
    chatId: 'c2',
    message: "Im good",
    sender: "Nithin",
    time: "2 42 pm",
    seen_status: "seen"
  },
  {
    id: '3',
    chatId: 'c3',
    message: "shall we go to cinema",
    sender: "Navaneeth",
    time: "2 45 pm",
    seen_status: "delivered"
  }
]

export function Chat({ username }: ChatProps) {
  const [chats, setChats] = useState<ChatItem[]>([
    { id: "user-1", name: "User 1" },
    { id: "user-2", name: "User 2" },
    { id: "group-1", name: "Group 1", isGroup: true },
  ]);
  const [userInput, setUserInput] = useState("");
  const [groupInput, setGroupInput] = useState("");
  const [selectedChat, setSelectedChat] = useState<ChatItem | null>(null);
  const [socket, setSocket] = useState<Socket | null>();
  const [selectedChatMessages, setSelectedChatMessages] = useState([
    ...initialChatMessages
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [broadcastMessageOthers, setBroadcastMessageOthers] = useState('');

  const createNewChat = (chat: ChatDetails) => {
    console.log(chat);
    // TODO: Emit a Socket.IO event to create or open this conversation.
    const newChat = {
      id: chat.key,
      name: chat.name,
      isGroup: false
    };

    const newChats = [...chats, newChat];
    setChats(newChats);
    console.log(`Updted chats`);
  };

  const handleCreateChat = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const dmUsername = userInput.trim();

    if (!dmUsername) {
      console.log("Enter username");
      return;
    }

    const key = [username, dmUsername].sort().join(":");

    if (!socket) {
      console.log('Socket is not connected');
      return;
    };

    const members = [username, dmUsername];

    const chatInfo = {
      key,
      members
    }

    socket.emit("chat:create-dm", chatInfo, (response: Response) => {
      console.log(response);
    });
    setUserInput("");
  };

  const handleCreateGroupSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const usernames = groupInput
      .split(",")
      .map((name) => name.trim())
      .filter(Boolean);

    if (usernames.length === 0) {
      console.log("Enter at least one username");
      return;
    }

    // TODO: Emit a Socket.IO event to create the group.
    console.log("Create group with:", usernames);
    setGroupInput("");
  };


  const handleSelectedChat = (chat: ChatItem) => {
    console.log(chat);
    console.log('selected chat', chat.name);
    setSelectedChat(chat);
    //update the messages with the chat messages
    //setSelectedChatMessages();
    const chatInfo = {
      id: chat.id,
      name: chat.name,
      type: chat.isGroup ? "group" : "dm"
    };
    if (!socket) {
      console.log(`Socket not connected`);
      return;
    }
    socket.emit("chat", chatInfo, (response: Response) => {
      console.log(response);
    })
  }


  const handleSendMessage = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!selectedChat) return;

    const messageInfo = {
      message: inputMessage,
      chatId: selectedChat.name,
      sender: username,
      time: new Date(),
      key: uuidv4()
    }

    if (!socket) return;
    socket?.emit("message:send", messageInfo, (response: Response) => {
      console.log(response.ok);
    });

    console.log(`Sent message successully`);
    setInputMessage('');
  }


  const handleBroadcast = (event: FormEvent) => {
    event.preventDefault();
    if (!socket) return;
    const messageInfo = {
      message: broadcastMessage,
      chatId: selectedChat,
      sender: username,
      time: new Date(),
      key: uuidv4()
    }
    socket.emit("broadcast:message", messageInfo);
    setBroadcastMessage('');
    console.log(`sent message to broadcast`);
  }

   const handleBroadcastOthers = (event: FormEvent) => {
    event.preventDefault();
    if (!socket) return;
    const messageInfo = {
      message: broadcastMessageOthers,
      chatId: selectedChat,
      sender: username,
      time: new Date(),
      key: uuidv4()
    }
    socket.emit("broadcast:others:send", messageInfo);
    setBroadcastMessageOthers('');
    console.log(`sent message to broadcast`);
  }

  useEffect(() => {
    const connectToSocket = () => {
      const newSocket = io("http://localhost:8080", {
        auth: { username },
        autoConnect: false,
        reconnection: true,
        reconnectionAttempts: 10,
        reconnectionDelay: 500,
      });
      setSocket(newSocket);
    }

    connectToSocket();

    //setSocket(newSocket);
  }, [username]);

  useEffect(() => {
    if (!socket) {
      return;
    }

    socket.on("connect", () => {
      console.log("Successfully connected:", socket.id);
      console.log("Connected:", socket.connected);
    });

    socket.on("connect_error", (error) => {
      console.error("Socket connection error:", error.message);
    });

    socket.on("session:ready", (data) => {
      console.log(`Session ready: data`, data);
    });

    socket.on("chat:new", (data) => {
      console.log(data);
      const newChat = data.chatDetails;
      createNewChat(newChat);
    });

    socket.on("message:new", (data) => {
      console.log('new message recieved', data);
      console.log(selectedChatMessages);
      setSelectedChatMessages((prevMessages) => [...prevMessages, data]);
      console.log(selectedChatMessages)
    });

    socket.on("broadcast:message", (data) => {
      console.log('new broadcast message recieved', data);
      console.log(selectedChatMessages);
      setSelectedChatMessages((prevMessages) => [...prevMessages, data]);
      console.log(selectedChatMessages)
    });

    socket.on("broadcast:others:message", (data) => {
      console.log('new broadcastothers  message recieved', data);
      console.log(selectedChatMessages);
      setSelectedChatMessages((prevMessages) => [...prevMessages, data]);
      console.log(selectedChatMessages)
    })

    socket.connect();

    return () => {
      socket.disconnect();
    };
  }, [socket]);

  return (
    <main className="chat-app">
      <header className="chat-header">
        <h1>Chats</h1>
        <p>Logged in as <strong>{username}</strong></p>
      </header>

      <aside className="chats-sidebar">
        <section className="chat-create-section">
          <h2>Start a conversation</h2>
          <form
            className="create-chat-form"
            onSubmit={handleCreateChat}
          >
            <input
              type="text"
              placeholder="Friend username"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
            />
            <button type="submit">Start chat</button>
          </form>
        </section>

        <section className="chat-create-section">
          <h2>Create a group</h2>
          <form
            className="create-chat-form"
            onSubmit={handleCreateGroupSubmit}
          >
            <input
              type="text"
              placeholder="Usernames, separated by commas"
              value={groupInput}
              onChange={(e) => setGroupInput(e.target.value)}
            />
            <button type="submit">Create group</button>
          </form>
        </section>

        <section className="chat-list-section">
          <h2>Your conversations</h2>
          <div className="chats-container">
            {chats.map((chat) => (
              <button
                type="button"
                className={`chat-info ${selectedChat?.id === chat.id ? "active" : ""
                  }`}
                key={uuidv4()}
                onClick={() => handleSelectedChat(chat)}
              >
                <span className="chat-avatar">
                  {chat.name.charAt(0).toUpperCase()}
                </span>
                <span className="chat-info-text">
                  <span className="chat-name">{chat.name}</span>
                  <span className="chat-type">
                    {chat.isGroup ? "Group" : "Direct message"}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </section>
        <section>
          <h2>Broadcast</h2>
          <form action="" onSubmit={handleBroadcast}>
            <input type="text" placeholder="send message to all" value={broadcastMessage} onChange={(e) => setBroadcastMessage(e.target.value)} />
            <button type="submit">Broadcast</button>
          </form>
        </section>
        <section>
          <h2>Broadcast to others</h2>
          <form action="" onSubmit={handleBroadcastOthers}>
            <input type="text" placeholder="send message to all" value={broadcastMessageOthers} onChange={(e) => setBroadcastMessageOthers(e.target.value)} />
            <button type="submit">Broadcast</button>
          </form>
        </section>
      </aside>

      <section className="messages-display">
        {selectedChat ? (
          <>
            <header className="conversation-header">
              <h2>{selectedChat.name}</h2>
            </header>

            <div className="messages-container">
              {selectedChatMessages.map((chatMessage: ChatMessage) => {
                return (
                  <>
                    {chatMessage.sender !== username && (
                      <div className="message received">
                        <p className="message-sender">{chatMessage.sender}</p>
                        <p className="message-text">{chatMessage.message}</p>
                        <p className="message-info">{chatMessage.time} . {chatMessage.seen_status}</p>
                      </div>
                    )}
                    {chatMessage.sender === username && (
                      <div className="message sent">
                        <p className="message-sender">{chatMessage.sender}</p>
                        <p className="message-text">{chatMessage.message}</p>
                        <p className="message-info">{chatMessage.time} . {chatMessage.seen_status}</p>
                      </div>
                    )}
                  </>
                )
              })}
            </div>

            <form
              className="message-input"
              onSubmit={handleSendMessage}
            >
              <input type="text" placeholder="Type a message..."
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)} />
              <button type="submit">Send</button>
            </form>
          </>
        ) : (
          <div className="empty-conversation">
            <h2>Select a conversation</h2>
            <p>Choose a chat from the left to view messages.</p>
          </div>
        )}
      </section>
    </main>
  );
}
