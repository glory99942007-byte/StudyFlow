import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../App.jsx";
import { apiRequest } from "../api.js";

export default function useSessions() {
  const { token } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const data = await apiRequest("/sessions", { token });
      setSessions(data.sessions);
      return data.sessions;
    } catch (requestError) {
      setError(requestError.message);
      throw requestError;
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    refresh().catch(() => {});
  }, [refresh]);

  return { sessions, setSessions, loading, error, setError, refresh };
}
