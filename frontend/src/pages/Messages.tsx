import { FormEvent, useEffect, useRef, useState } from "react";
import axiosInstance from "../api/axiosInstance";
import { getSocket } from "../api/socket";
import Loader from "../components/ui/Loader";
import { Conversation, Message } from "../types";

const Messages = () => {
  const [convs, setConvs] = useState<Conversation[]>([]);
  const [selected, setSelected] = useState<string>("");
  const [msgs, setMsgs] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: "smooth" }), 40);
  };

  const loadConversations = () => {
    setLoadingConversations(true);
    axiosInstance
      .get("/messages/conversations")
      .then((r) => {
        setConvs(r.data.data);
        if (r.data.data[0] && !selected) setSelected(r.data.data[0]._id);
      })
      .finally(() => setLoadingConversations(false));
  };

  useEffect(() => {
    loadConversations();

    const socket = getSocket();

    const handleConversationCreated = (conversation: Conversation) => {
      setConvs((current) => {
        if (current.some((c) => c._id === conversation._id)) return current;
        return [conversation, ...current];
      });
    };

    socket.on("conversation:created", handleConversationCreated);

    return () => {
      socket.off("conversation:created", handleConversationCreated);
    };
  }, []);

  useEffect(() => {
    if (!selected) return;

    setLoadingMessages(true);
    axiosInstance
      .get(`/messages/conversations/${selected}/messages`)
      .then((r) => {
        setMsgs(r.data.data);
        scrollToBottom();
      })
      .finally(() => setLoadingMessages(false));

    const socket = getSocket();
    socket.emit("conversation:join", selected);

    const handleNewMessage = (message: Message & { conversation?: string }) => {
      const messageConversation = String((message as any).conversation || selected);
      if (messageConversation !== selected) return;

      setMsgs((current) => {
        if (current.some((m) => m._id === message._id)) return current;
        return [...current, message];
      });
      scrollToBottom();
    };

    socket.on("message:new", handleNewMessage);

    return () => {
      socket.off("message:new", handleNewMessage);
    };
  }, [selected]);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    const content = text.trim();
    if (!content || !selected) return;

    setSending(true);
    const socket = getSocket();

    socket.emit(
      "message:send",
      { conversationId: selected, content },
      (response: { success: boolean; message?: string }) => {
        setSending(false);
        if (!response.success) {
          alert(response.message || "Could not send message");
          return;
        }
        setText("");
      }
    );
  };

  const selectedConversation = convs.find((c) => c._id === selected);

  return (
    <>
      <h1 className="page-title">Messages</h1>
      <p className="page-subtitle">Real-time internal messaging between volunteer and requester.</p>

      <div className="messages card">
        <aside>
          {loadingConversations ? (
            <Loader />
          ) : convs.length === 0 ? (
            <p className="empty-state">No conversation yet. A conversation is created when an application is accepted.</p>
          ) : (
            convs.map((c) => (
              <button className={selected === c._id ? "active" : ""} onClick={() => setSelected(c._id)} key={c._id}>
                <strong>{c.mission?.title}</strong>
                <span>{c.mission?.city}</span>
              </button>
            ))
          )}
        </aside>

        <section>
          {!selected ? (
            <div className="empty-state centered">Select a conversation</div>
          ) : (
            <>
              <div className="chat-header">
                <strong>{selectedConversation?.mission?.title}</strong>
                <span>Socket.IO live conversation</span>
              </div>

              {loadingMessages ? (
                <Loader />
              ) : (
                <div className="chat">
                  {msgs.map((m) => (
                    <div className="chat-message" key={m._id}>
                      <b>{m.sender?.fullName}:</b>
                      <p>{m.content}</p>
                    </div>
                  ))}
                  <div ref={chatEndRef} />
                </div>
              )}

              <form onSubmit={send}>
                <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message..." />
                <button disabled={sending || !text.trim()}>{sending ? "Sending..." : "Send"}</button>
              </form>
            </>
          )}
        </section>
      </div>
    </>
  );
};

export default Messages;
