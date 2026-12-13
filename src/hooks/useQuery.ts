import { useCallback, useEffect, useRef, useState } from "react";

type Result<T> = { key: string; data: T | null; error: unknown };

export function useQuery<T>(
  key: string,
  fetcher: () => Promise<T>,
  enabled = true,
) {
  const fetcherRef = useRef(fetcher);
  useEffect(() => {
    fetcherRef.current = fetcher; // luôn gọi bản fetcher mới nhất
  });

  const [version, setVersion] = useState(0);
  const [result, setResult] = useState<Result<T> | null>(null);
  const requestKey = `${key}#${version}`;

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    fetcherRef
      .current()
      .then((data) => {
        if (active) setResult({ key: requestKey, data, error: null });
      })
      .catch((error: unknown) => {
        // Giữ dữ liệu cũ khi tải lỗi (giao diện vẫn hiện được thông báo lỗi)
        if (active)
          setResult((prev) => ({
            key: requestKey,
            data: prev?.data ?? null,
            error,
          }));
      });
    return () => {
      active = false;
    };
  }, [requestKey, enabled]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const setData = useCallback(
    (data: T) => setResult({ key: requestKey, data, error: null }),
    [requestKey],
  );

  const loading = enabled && result?.key !== requestKey;
  return {
    data: result?.data ?? null,
    error: !loading && result?.key === requestKey ? result.error : null,
    loading,
    reload,
    setData,
  };
}
