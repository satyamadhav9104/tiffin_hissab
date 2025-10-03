"use client";

import React, { useEffect, useMemo, useState } from "react";

const roommates = ["Satyam", "Sujit", "Prem", "Om"];
const tiffinCosts = { full: 60, half: 30, none: 0 };
const mealStates = ["none", "half", "full"];
const mealStateText = { none: "—", half: "H", full: "F" };

export default function Home() {
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [tiffinData, setTiffinData] = useState({});
  const [sessionUser, setSessionUser] = useState("");

  useEffect(() => {
    // Retrieve current user from server via API so HttpOnly cookie is respected
    fetch("/api/me")
      .then((r) => r.json())
      .then((d) => {
        setSessionUser(String(d?.user || "").toLowerCase());
      })
      .catch(() => setSessionUser(""));
  }, []);

  function toDisplayName(usernameLower) {
    const map = { satyam: "Satyam", sujit: "Sujit", prem: "Prem", om: "Om" };
    return map[usernameLower] || usernameLower;
  }

  function formatDate(date) {
    const d = new Date(date);
    let month = String(d.getMonth() + 1);
    let day = String(d.getDate());
    const year = d.getFullYear();
    if (month.length < 2) month = "0" + month;
    if (day.length < 2) day = "0" + day;
    return [year, month, day].join("-");
  }

  function onCellClick(dateStr, roommate, meal) {
    // Only allow editing for the logged-in user's own cells
    const myDisplay = toDisplayName(sessionUser);
    if (roommate !== myDisplay) return;
    setTiffinData((prev) => {
      const next = { ...prev };
      const day = { ...(next[dateStr] || { date: dateStr }) };
      const person = {
        ...(day[roommate] || { morning: "none", evening: "none", cost: 0 }),
      };
      const currentState = person[meal];
      const currentIndex = mealStates.indexOf(currentState);
      const nextState = mealStates[(currentIndex + 1) % mealStates.length];
      person[meal] = nextState;
      const morningCost = tiffinCosts[person.morning];
      const eveningCost = tiffinCosts[person.evening];
      person.cost = morningCost + eveningCost;
      day[roommate] = person;
      next[dateStr] = day;
      return next;
    });
  }

  const metrics = useMemo(() => {
    const sumByUser = { Satyam: 0, Sujit: 0, Prem: 0, Om: 0 };
    const countsByUser = {
      Satyam: { half: 0, full: 0 },
      Sujit: { half: 0, full: 0 },
      Prem: { half: 0, full: 0 },
      Om: { half: 0, full: 0 },
    };
    let grandTotal = 0;
    let grandHalf = 0;
    let grandFull = 0;

    const month = currentDate.getMonth();
    const year = currentDate.getFullYear();
    for (const dateStr in tiffinData) {
      const entry = new Date(dateStr);
      if (entry.getUTCMonth() === month && entry.getUTCFullYear() === year) {
        const day = tiffinData[dateStr];
        roommates.forEach((name) => {
          const p = day[name];
          if (!p) return;
          if (p.cost) {
            sumByUser[name] += p.cost;
            grandTotal += p.cost;
          }
          if (p.morning === "half") {
            countsByUser[name].half += 1;
            grandHalf += 1;
          } else if (p.morning === "full") {
            countsByUser[name].full += 1;
            grandFull += 1;
          }
          if (p.evening === "half") {
            countsByUser[name].half += 1;
            grandHalf += 1;
          } else if (p.evening === "full") {
            countsByUser[name].full += 1;
            grandFull += 1;
          }
        });
      }
    }
    return { sumByUser, countsByUser, grand: { total: grandTotal, half: grandHalf, full: grandFull } };
  }, [tiffinData, currentDate]);

  const daysInMonth = useMemo(
    () => new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate(),
    [currentDate]
  );

  const todayLabel = useMemo(() => {
    const d = new Date();
    return `${d.getDate()} ${d.toLocaleString("default", { month: "short" })}`;
  }, []);

  return (
    <div className="antialiased min-h-screen">
      <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-sm text-orange-500">Welcome</p>
            <p className="text-2xl font-semibold text-orange-700">
              {toDisplayName(sessionUser) || "User"}
            </p>
          </div>
        </div>
        <header className="text-center my-6">
          <h1 className="text-4xl font-semibold tracking-tight text-gray-200">October 2025</h1>
        </header>

        <main className="rounded-2xl bg-white/5 backdrop-blur-md shadow-[0_0_0_1px_rgba(255,255,255,0.06)] p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="inline-flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-gray-200">
              <button
                onClick={() =>
                  setCurrentDate((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))
                }
                aria-label="Previous month"
                className="p-2 rounded-lg hover:bg-white/10 transition-colors"
              >
                <span className="text-xl">‹</span>
              </button>
              <h2 className="text-lg sm:text-xl font-medium">
                {currentDate.toLocaleString("default", { month: "long" })} {currentDate.getFullYear()}
              </h2>
              <button
                onClick={() =>
                  setCurrentDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))
                }
                aria-label="Next month"
                className="p-2 rounded-lg hover:bg-white/10 transition-colors"
              >
                <span className="text-xl">›</span>
              </button>
            </div>
            <div className="hidden sm:flex items-center gap-2">
              <span className="chip bg-white/5 ring-white/10 text-gray-200">Full (₹{tiffinCosts.full})</span>
              <span className="chip bg-white/5 ring-white/10 text-gray-300">Half (₹{tiffinCosts.half})</span>
              <span className="chip bg-white/5 ring-white/10 text-gray-300">Today: {todayLabel}</span>
            </div>
          </div>

           <div className="overflow-x-auto -webkit-overflow-scrolling-touch">
            <table className="w-full border-separate border-spacing-0">
              <thead className="bg-white/0">
                <tr>
                  <th className="sticky left-0 bg-transparent z-10 text-sm font-medium text-gray-300 px-3 py-2 text-left">Date</th>
                  {roommates.map((name) => (
                    <th key={name} className="text-sm font-medium text-gray-300 px-3 py-2 text-left" colSpan={2}>
                      {name}
                    </th>
                  ))}
                </tr>
                <tr>
                  <th className="sticky left-0 bg-transparent z-10"></th>
                  {roommates.map((name) => (
                    <React.Fragment key={`${name}-labels`}>
                      <td className="text-xs text-gray-400 px-3 py-1">AM</td>
                      <td className="text-xs text-gray-400 px-3 py-1">PM</td>
                    </React.Fragment>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: daysInMonth }).map((_, idx) => {
                  const day = idx + 1;
                  const date = new Date(
                    currentDate.getFullYear(),
                    currentDate.getMonth(),
                    day
                  );
                  const dateStr = formatDate(date);
                  const dayData = tiffinData[dateStr] || {};
                  return (
                    <tr key={dateStr} className="border-b border-white/5 hover:bg-white/[0.03]">
                      <td className="sticky left-0 bg-transparent text-sm px-3 py-3">
                        <div className="flex flex-col">
                          <span className="font-medium text-gray-200">
                            {day} {date.toLocaleString("default", { month: "short" })}
                          </span>
                          <span className="text-[11px] text-gray-400 uppercase tracking-wide">
                            {date.toLocaleString("default", { weekday: "short" })}
                          </span>
                        </div>
                      </td>
                      {roommates.map((name) => {
                        const myDisplay = toDisplayName(sessionUser);
                        const isMine = name === myDisplay;
                        const person = dayData[name] || { morning: "none", evening: "none" };
                        return (
                          <React.Fragment key={`${dateStr}-${name}`}>
                            <td>
                              <div
                                className={`w-8 h-8 sm:w-9 sm:h-9 inline-flex items-center justify-center rounded-lg font-semibold text-xs transition-all select-none meal-chip state-${person.morning} ${
                                  isMine ? "cursor-pointer hover:scale-[1.03]" : "pointer-events-none opacity-60"
                                }`}
                                title={isMine ? "Click to toggle" : "Read-only"}
                                onClick={() => onCellClick(dateStr, name, "morning")}
                              >
                                {mealStateText[person.morning]}
                              </div>
                            </td>
                            <td>
                              <div
                                className={`w-8 h-8 sm:w-9 sm:h-9 inline-flex items-center justify-center rounded-lg font-semibold text-xs transition-all select-none meal-chip state-${person.evening} ${
                                  isMine ? "cursor-pointer hover:scale-[1.03]" : "pointer-events-none opacity-60"
                                }`}
                                title={isMine ? "Click to toggle" : "Read-only"}
                                onClick={() => onCellClick(dateStr, name, "evening")}
                              >
                                {mealStateText[person.evening]}
                              </div>
                            </td>
                          </React.Fragment>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-8 border-t pt-8">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {roommates.map((name) => (
                <div key={name} className="bg-white/5 p-4 rounded-xl text-center shadow-[0_0_0_1px_rgba(255,255,255,0.06)]">
                  <p className="text-sm font-medium text-gray-300">{name}</p>
                  <p className="text-3xl font-bold text-gray-100 mt-1">₹{metrics.sumByUser[name]}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    <span className="chip bg-white/5 ring-white/10 text-gray-200">{metrics.countsByUser[name].full}F</span>
                    <span className="ml-2 chip bg-white/5 ring-white/10 text-gray-300">{metrics.countsByUser[name].half}H</span>
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-col items-center">
              <div className="rounded-xl bg-white/5 text-white px-4 py-3 text-center shadow-[0_0_0_1px_rgba(255,255,255,0.06)]">
                <p className="text-sm text-gray-300">Grand total</p>
                <p className="text-2xl font-bold text-gray-100">₹{metrics.grand.total}</p>
                <p className="text-xs text-gray-300 mt-1">
                  <span className="chip bg-white/5 ring-white/10 text-gray-200">{metrics.grand.full}F</span>
                  <span className="ml-2 chip bg-white/5 ring-white/10 text-gray-300">{metrics.grand.half}H</span>
                </p>
              </div>
              <button className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#6d5efc] hover:bg-[#5a4cf1] px-4 py-2 text-white text-sm shadow">
                ✨ Suggest a Meal Plan
              </button>
            </div>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await fetch("/api/logout", { method: "POST" });
              window.location.href = "/login";
            }}
            className="mt-8"
          >
            <button className="px-5 py-3 rounded-lg bg-white/5 text-gray-200 hover:bg-white/10 text-base shadow-[0_0_0_1px_rgba(255,255,255,0.06)]">
              Logout
            </button>
          </form>
        </main>
      </div>

      <style jsx global>{`
        .meal-chip.state-none { background-color: transparent; color: #8b8b91; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.08); }
        .meal-chip.state-half { background-color: #b7791f33; color: #f6ad55; box-shadow: inset 0 0 0 1px rgba(246,173,85,0.35); }
        .meal-chip.state-full { background-color: #2f855a33; color: #68d391; box-shadow: inset 0 0 0 1px rgba(104,211,145,0.35); }
      `}</style>
    </div>
  );
}
