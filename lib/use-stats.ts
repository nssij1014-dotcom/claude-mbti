"use client";
// 통계 조회 훅. 같은 기간은 페이지 안에서 한 번만 요청한다.

import { useEffect, useState } from "react";
import type { StatsPeriod } from "@core/api-constants";
import type { StatsResponse } from "@core/schemas/api";
import { isObj } from "./guards";

const cache = new Map<StatsPeriod, Promise<StatsResponse>>();

export function fetchStats(period: StatsPeriod, force = false): Promise<StatsResponse> {
  if (force) cache.delete(period);
  let p = cache.get(period);
  if (!p) {
    p = fetch(`/api/stats?period=${period}`)
      .then(async (r) => {
        if (!r.ok) throw new Error(`stats ${r.status}`);
        const body: unknown = await r.json();
        if (!isObj(body) || typeof body.total !== "number" || !Array.isArray(body.types) || !Array.isArray(body.axes)) {
          throw new Error("stats 응답 형식 오류");
        }
        return body as StatsResponse;
      })
      .catch((e) => {
        cache.delete(period);
        throw e;
      });
    cache.set(period, p);
  }
  return p;
}

export type StatsState = { status: "loading" } | { status: "error" } | { status: "ok"; data: StatsResponse };

export function useStats(period: StatsPeriod, reloadKey = 0): StatsState {
  const [state, setState] = useState<StatsState>({ status: "loading" });
  useEffect(() => {
    let alive = true;
    setState({ status: "loading" });
    fetchStats(period, reloadKey > 0)
      .then((data) => alive && setState({ status: "ok", data }))
      .catch(() => alive && setState({ status: "error" }));
    return () => {
      alive = false;
    };
  }, [period, reloadKey]);
  return state;
}
