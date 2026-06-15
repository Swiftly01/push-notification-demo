import PushNotifications from "./components/PushNotifications";

export default function App() {
  return (
    <div className="page">
      <div className="console">
        <div className="console-header">
          <p className="eyebrow">Mokanik · Push Test Console</p>
          <h1>Push notifications</h1>
          <p>
            Enable notifications to register this browser for push messages from the
            Mokanik backend, then send a test message to see it show up below.
          </p>
        </div>

        <PushNotifications />

        <p className="footer-note">
          Backend endpoint expected at <code>POST /notifications/register-token</code>.
          Edit <code>BACKEND_URL</code> in{" "}
          <code>src/components/PushNotifications.jsx</code> to point at your NestJS API.
        </p>
      </div>
    </div>
  );
}
