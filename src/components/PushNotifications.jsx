import { useState } from "react";
import { useFcmToken } from "../hooks/useFcmToken";


const BACKEND_URL = "http://localhost:3000";


const jwtToken =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIzZTI4NTE5Ny1lN2FjLTRlNTQtOWRjOC0wYmE5ZmZmMTY1ZmYiLCJlbWFpbCI6ImpvaG4uZG9lQGV4YW1wbGUuY29tIiwicGhvbmVOdW1iZXIiOiIrMjM0NzAzMjA5MDk4OSIsInJvbGUiOiJjdXN0b21lciIsImlhdCI6MTc4MTUyOTEwNiwiZXhwIjoxNzgxNTMyNzA2fQ.hRZ6Hmq-NH3GR3J2fb75TeRScuM7-zeqQXN56941Pb4";

function StatusDot({ permission }) {
  const cls =
    permission === "granted"
      ? "granted"
      : permission === "denied"
        ? "denied"
        : "default";
  return <span className={`status-dot ${cls}`} />;
}

function statusLabel(permission) {
  if (permission === "granted") return "Notifications enabled";
  if (permission === "denied") return "Notifications blocked";
  return "Notifications not enabled yet";
}

export default function PushNotifications() {
  const { token, permission, error, lastMessage, requestPermissionAndToken } =
    useFcmToken();
  const [copied, setCopied] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [actionError, setActionError] = useState(null);
  const [messages, setMessages] = useState([]);

  // Keep a running log of foreground messages.
  // Compare against the raw payload reference (_raw) so this only fires once per new message.
  if (lastMessage && messages[0]?._raw !== lastMessage) {
    const entry = {
      ...lastMessage,
      _raw: lastMessage,
      _receivedAt: new Date().toLocaleTimeString(),
    };
    setMessages((prev) => [entry, ...prev].slice(0, 20));
  }

  const handleCopy = async () => {
    if (!token) return;
    await navigator.clipboard.writeText(token);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  // Shared helper for enable/disable since both hit the same shape of endpoint
  const updateSubscription = async (endpoint, nextSubscribedState) => {
    if (!token) return;

    setActionError(null);

    const payload =
      endpoint === "disable"
        ? {
            notificationToken: token,
          }
        : {
            deviceType: "WEB",
            notificationToken: token,
          };

    try {
      const res = await fetch(`${BACKEND_URL}/notifications/${endpoint}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error(`Server responded with ${res.status}`);

      const data = await res.json();
      console.log("Backend response:", data);

      setSubscribed(nextSubscribedState);
    } catch (err) {
      setActionError(`Could not reach backend (${err.message}).`);
    }
  };

  const handleRegister = () => updateSubscription("enable", true);
  const handleDisable = () => updateSubscription("disable", false);

  return (
    <>
      <div className="panel">
        <div className="status-row">
          <div className="status-left">
            <StatusDot permission={permission} />
            <div className="status-text">
              <span className="label">Status</span>
              {statusLabel(permission)}
            </div>
          </div>

          {permission !== "granted" && (
            <button className="primary" onClick={requestPermissionAndToken}>
              Enable notifications
            </button>
          )}
        </div>

        {error && <p className="error-text">{error}</p>}

        {token && (
          <div className="token-block">
            <span className="label">Device token</span>
            <div className="token-value">
              <code>{token}</code>
              <button className="ghost" onClick={handleCopy}>
                {copied ? "Copied" : "Copy"}
              </button>
            </div>

            <div
              style={{
                marginTop: 12,
                display: "flex",
                gap: 8,
                alignItems: "center",
              }}
            >
              {subscribed ? (
                <button className="ghost" onClick={handleDisable}>
                  Disable notifications
                </button>
              ) : (
                <button className="ghost" onClick={handleRegister}>
                  Send token to backend
                </button>
              )}
              {actionError && (
                <span className="error-text" style={{ margin: 0 }}>
                  {actionError}
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="panel">
        <div className="feed-header">
          <span className="label">Live message feed</span>
          <span className="label">{messages.length} received</span>
        </div>

        <div className="feed">
          {messages.length === 0 ? (
            <div className="feed-empty">
              No messages yet. Send a test push from your backend or the
              Firebase console while this tab is open to see it appear here.
            </div>
          ) : (
            messages.map((msg, i) => {
              const title = msg.notification?.title;
              const body = msg.notification?.body;
              const hasPreview = Boolean(title) || Boolean(body);

              return (
                <div className="feed-item" key={i}>
                  <span className="timestamp">{msg._receivedAt}</span>
                  {hasPreview ? (
                    <>
                      <span className="title">{title || "(no title)"}</span>
                      <div className="body">{body}</div>
                    </>
                  ) : (
                    <div className="body">
                      <code>{JSON.stringify(msg.raw, null, 2)}</code>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </>
  );
}
