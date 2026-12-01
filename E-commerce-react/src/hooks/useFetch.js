import { useEffect, useState } from "react";

// Usage: const { data, loading, error, reload } = useFetch(() => getProducts(), [deps]);
const useFetch = (fetcher, deps = []) => {
  const [tick, setTick] = useState(0); // changes when we call reload()
  const [result, setResult] = useState({ key: null, data: null, error: "" });

  // "key" describes the request we want right now
  const key = JSON.stringify([...deps, tick]);

  useEffect(() => {
    let ignore = false; // ignore old responses if the request changed meanwhile

    fetcher()
      .then((data) => {
        if (!ignore) setResult({ key, data, error: "" });
      })
      .catch((err) => {
        if (!ignore) setResult({ key, data: null, error: err.message });
      });

    return () => {
      ignore = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // Still waiting if the saved result belongs to an older request
  const loading = result.key !== key;

  return {
    data: loading ? null : result.data,
    error: loading ? "" : result.error,
    loading,
    reload: () => setTick((t) => t + 1),
  };
};

export default useFetch;